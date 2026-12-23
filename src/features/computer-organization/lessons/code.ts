// C snippets shown behind the "Show code" button of each lesson. They mirror
// what the step engine does, so a student can read the rule next to the diagram.

import type { LessonId } from './types';

export const LESSON_CODE: Record<LessonId, string> = {
  'cache-direct': `// Cache walkthrough: 128 B cache, 16 B (4-word) blocks, 8 blocks
// 32-bit byte address: 25-bit tag | 3-bit index | 4-bit offset (§5.3)
#define CACHE_BYTES  128
#define BLOCK_BYTES  16
#define BLOCKS       (CACHE_BYTES / BLOCK_BYTES)      // 8
typedef struct { int valid; int tag; int word[4]; } Block;
Block cache[BLOCKS];                              // valid = 0 at reset

int access(int address, int *hits, int *misses) {
    int block  = address / 16;                    // address / 16
    int offset = address % 16;                    // address mod 16
    int word   = offset / 4;                      // 2 bits pick the word
    int index  = block % BLOCKS;                  // block mod 8
    int tag    = block / BLOCKS;                  // block / 8

    Block *row = &cache[index];
    if (row->valid && row->tag == tag) {          // HIT
        (*hits)++;
        return row->word[word];
    }
    (*misses)++;                                  // MISS: conflict if row was valid
    row->valid = 1;
    row->tag = tag;
    for (int w = 0; w < 4; w++) row->word[w] = block * 4 + w;
    return row->word[word];
}`,

  'cache-associative': `// 2-way and 4-way set-associative caches over the same 128 B / 16 B design
// 14 addresses: 0x0000,0x0004,0x0000,0x0010,0x0018,0x0020,0x0024,
//               0x0080,0x0000,0x0080,0x0024,0x0040,0x0008,0x0020
// Direct: 6 hits, 8 misses (42.9%) - 2-way: 8/6 (57.1%) - 4-way: 9/5 (64.3%)

typedef struct { int valid, block, last_used; } Way;
#define SETS  4
#define WAYS  2
Way cache[SETS][WAYS];              // 4-way: SETS 2, WAYS 4; 1-way: SETS 8, WAYS 1

int access(int address, int use) {
    int block = address / 16;
    int index = block % SETS;
    int tag   = block / SETS;
    Way *set  = cache[index];

    for (int w = 0; w < WAYS; w++) {              // hit: refresh last-used stamp
        if (set[w].valid && set[w].block == block) {
            set[w].last_used = use;
            return 1;
        }
    }
    int victim = 0;                               // miss: empty way or exact LRU
    for (int w = 0; w < WAYS; w++) {
        if (!set[w].valid) { victim = w; break; }
        if (set[w].last_used < set[victim].last_used) victim = w;
    }
    set[victim] = (Way){ 1, block, use };         // evicted block leaves here
    return 0;
}

// AMAT = hit time + miss rate * miss penalty
// 1 + 0.571 * 100 = 58.14, 1 + 0.429 * 100 = 43.86, 1 + 0.357 * 100 = 36.71 cycles`,

  'virtual-memory': `// Virtual -> physical translation with a TLB and one page table (Figure 5.26)
// 32-bit virtual address: 20-bit VPN | 12-bit page offset (4 KiB pages)
// Physical page number: 18 bits, so the physical address has 30 bits

#define PAGE_OFFSET_BITS 12
#define PAGE_SIZE        (1 << PAGE_OFFSET_BITS)

typedef struct { int vpn, ppn; } TlbEntry;
TlbEntry tlb[4];                                  // small, fully associative

int translate(int ppn, int va) {
    int vpn    = va >> PAGE_OFFSET_BITS;          // upper 20 bits
    int offset = va & (PAGE_SIZE - 1);            // lower 12 bits, unchanged

    if (!tlb_lookup(vpn, &ppn)) {                 // TLB miss
        int pte = page_table[vpn];                // walk the page table
        if (!(pte & VALID)) {                     // valid = 0: page fault
            frame = os_load_page_from_disk(vpn);  // copy page, update PTE
            pte = (frame << 1) | VALID;
            page_table[vpn] = pte;
        }
        ppn = pte >> 1;
        tlb_insert(vpn, ppn);                     // remember the translation
    }
    return (ppn << PAGE_OFFSET_BITS) | offset;    // physical address
}`,

  'instruction-formats': `// MIPS fields: all instructions are 32 bits (Figures 2.4-2.6)
#define OP(word)     (((word) >> 26) & 0x3f)
#define RS(word)     (((word) >> 21) & 0x1f)
#define RT(word)     (((word) >> 16) & 0x1f)
#define RD(word)     (((word) >> 11) & 0x1f)
#define SHAMT(word)  (((word) >>  6) & 0x1f)
#define FUNCT(word)  ((word) & 0x3f)
#define IMM(word)    ((word) & 0xffff)
#define JADDR(word)  ((word) & 0x03ffffff)

// R-format: op rs rt rd shamt funct
//   add $s1,$s2,$s3 -> 0x02538820
// I-format: op rs rt immediate
//   lw $t0,32($s3)  -> 0x8E680020
// J-format: op address (words)
//   j 10000         -> 0x08002710

int jump_target(int pc, int word) {
    int pc_plus_4 = pc + 4;
    int address   = JADDR(word);                  // 26-bit field
    return (pc_plus_4 & 0xf0000000) | (address << 2);
}`,

  'dram': `// DRAM row buffer: a 5-bit address is a 2-bit row plus a 3-bit column
// 4 rows x 8 columns. Opening a row costs a full row access; another
// column of the open row is served from the row buffer.

#define ROW_MISS_NS 60      // book: DRAM access 50-70 ns
#define ROW_HIT_NS  10      // illustrative column access

typedef struct {
    int open_row;           // -1: row buffer empty
    int row[4][8];
} Dram;

int read_column(Dram *d, int address, int *row_hits, int *row_misses) {
    int row = (address >> 3) & 0b11;      // top 2 bits
    int col = address & 0b111;            // low 3 bits

    if (d->open_row != row) {             // row miss: activate the row
        (*row_misses)++;
        d->open_row = row;                // whole row into the row buffer
        return d->row[row][col], ROW_MISS_NS;
    }
    (*row_hits)++;                        // row hit: column mux only
    return d->row[row][col], ROW_HIT_NS;
}`,

  'ieee754': `// IEEE 754 single precision: 1 sign bit, 8 exponent bits (bias 127),
// 23 fraction bits. Double precision uses 11 exponent bits (bias 1023)
// and 52 fraction bits.
//   0.75 = 1.1(2) x 2^-1  -> single 0x3F400000, double 0x3FE8000000000000
//   0xC0A00000 = 11000000101000000000000000000000 -> -5.0

union f32 { float f; unsigned int bits; };

unsigned int encode_single(int sign, int unbiased, unsigned int fraction) {
    unsigned int exponent = (unsigned int)(unbiased + 127);   // bias 127
    return ((unsigned int)(sign & 1) << 31)
         | ((exponent & 0xff) << 23)
         | (fraction & 0x7fffff);                             // 23 bits
}

double decode_single(unsigned int bits) {
    int sign          = (bits >> 31) & 1;
    int exponent      = (bits >> 23) & 0xff;
    unsigned int frac = bits & 0x7fffff;

    double value = 1.0 + (double)frac / (1u << 23);           // 1.fraction
    value *= (1 << (exponent - 127));                         // x 2^(e-127)
    return sign ? -value : value;                             // 0xC0A00000 -> -5.0
}`,

  'memory-layout': `// Bytes, arrays, structs, endianness and alignment (Exercise 2.38)
// Big-endian (MIPS): 0x11223344 at 0x10000000 -> 11 22 33 44
// Little-endian:                             -> 44 33 22 11

struct Padded {          // offset  size
    char tag;            //   0      1
    /* 3 bytes padding */
    int  value;          //   4      4   must start at a multiple of 4
    char kind;           //   8      1
    /* 3 bytes tail padding */
};                       // sizeof(struct Padded) == 12

struct Reordered {
    int  value;          //   0      4
    char tag;            //   4      1
    char kind;           //   5      1
    /* 2 bytes tail padding */
};                       // sizeof(struct Reordered) == 8

int A[4] = {10, 20, 30, 40};     // A[0] at 0x1000, A[1] at 0x1004, ...
int *p = &A[8];                  // 0x1000 + 8 * 4 = 0x1020
// lw $t0,32($s3)   with $s3 = 0x1000 loads A[8]`,
};
