
import re

file_path = r"c:\Users\azert\OneDrive\Desktop\PFE\pfe\resources\js\routes\tickets\index.ts"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Split into blocks based on JSDoc start, but keep the delimiter
# We can mistakenly split internal comments, but the structure is very regular.
# "/**" starts a block.
# However, splitting by "/**" might be messy if not handled carefully.

# Alternative: regex to find blocks associated with Api\TicketController
# Pattern looks for:
# /**
# * @see \App\Http\Controllers\Api\TicketController
# ...
# <function_name>.form = <form_name> (Ending of a block roughly)

# Let's simple go line by line.
lines = content.splitlines()
new_lines = []
skip_mode = False
buffer = []

def process_buffer(buf):
    # Check if buffer contains Api controller reference
    text = "\n".join(buf)
    if "@see \\App\\Http\\Controllers\\Api\\TicketController" in text:
        return [] # Drop this block
    return buf

current_block = []
in_block = False

# The file starts with imports, then blocks.
# Imports don't start with /** usually, or at least the route blocks do.
# Route blocks start with /** and generally end with <name>.form = <nameForm> or just before the next /**.

# Let's assume safely:
# Collect lines. if line starts with /**, it's a start of a new potential route block.
# If we were building a block, process it.
# If not start of block, append to current block.

for line in lines:
    if line.strip().startswith("/**") and "@see" in "".join(lines[lines.index(line):lines.index(line)+5]):
        # This check is a bit weak for "lookahead", so let's just collect.
        pass

# Refined Logic:
# 1. Keep headers (imports) until the first /**
# 2. Accumulate lines. When a new /** is encountered (and it looks like a route doc), flush the previous accumulator.
# 3. Decision to keep/drop is based on the flushed accumulator content.

final_lines = []
chunk = []

for i, line in enumerate(lines):
    if line.strip().startswith("/**") and i > 5: # Skip initial file comments if any, but imports are first.
        # Check if this is a new block start.
        # Process strictly previous chunk
        if chunk:
            s_chunk = "\n".join(chunk)
            if "@see \\App\\Http\\Controllers\\Api\\TicketController" in s_chunk:
                # Discard
                pass
            else:
                final_lines.extend(chunk)
        chunk = [line]
    else:
        chunk.append(line)

# Flush last chunk
if chunk:
    s_chunk = "\n".join(chunk)
    if "@see \\App\\Http\\Controllers\\Api\\TicketController" in s_chunk:
        pass
    else:
        final_lines.extend(chunk)

with open(file_path, "w", encoding="utf-8") as f:
    f.write("\n".join(final_lines) + "\n")

print(f"Cleaned {file_path}")
