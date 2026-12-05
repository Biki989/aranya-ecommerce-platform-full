#!/usr/bin/env bash
# Generates the Aranya brand asset set with the Z-AI image CLI.
set -euo pipefail
OUT="/home/z/my-project/apps/storefront/public/images/raw"
mkdir -p "$OUT"

STYLE="premium editorial product photography, dark obsidian stone surface, dramatic chiaroscuro lighting, warm amber rim light, deep shadows, shallow depth of field, ultra realistic, cinematic, high-end consumer brand campaign, no text, no labels, no logos, no watermark, centered composition"

gen () {
  local name="$1"; local size="$2"; local prompt="$3"
  if [ -f "$OUT/$name.png" ]; then echo "skip $name"; return; fi
  echo "generating $name"
  z-ai image -p "$prompt, $STYLE" -o "$OUT/$name.png" -s "$size" >/dev/null 2>&1 || echo "FAILED $name"
}

# Hero + categories
gen hero-honey 1344x768 "A single heavy glass jar of raw wild forest honey glowing from within, thick honey slowly drizzling from a wooden dipper above the jar, black volcanic stone, moody dark background, single dramatic light source"
gen cat-honey 1024x1024 "A glass jar of amber honey with a wooden honey dipper resting beside it, honey ribbon cascading, dark stone"
gen cat-soap 1024x1024 "Three handmade soap bars stacked with rough cut edges, oat flakes and dried lavender scattered, dark stone"
gen cat-oils 1024x1024 "Two amber glass bottles of cold pressed oil with golden liquid, one bottle lying down, dramatic reflections, dark stone"
gen cat-gifts 1024x1024 "A premium gift box in matte black paper with a brass clasp, honey jar and soap visible, dark stone"

# Products
gen prod-wild-forest-honey 1024x1024 "A tall glass jar of dark amber wild forest honey with a black metal lid, blank unlabeled glass, glowing honey"
gen prod-acacia-honey 1024x1024 "A small clear glass jar of light golden acacia honey with a brass lid, blank unlabeled glass"
gen prod-honeycomb 1024x1024 "A glass jar filled with golden honey and a large piece of honeycomb inside, black lid, blank label"
gen prod-lavender-soap 1024x1024 "A rustic handmade lavender and oatmeal soap bar with dried purple lavender buds on top, rough texture"
gen prod-charcoal-soap 1024x1024 "A matte black activated charcoal soap bar with fine grain texture, dramatic side light"
gen prod-rose-soap 1024x1024 "A cream colored goat milk and rose soap bar with dried rose petals, soft texture"
gen prod-almond-oil 1024x1024 "A slim amber glass bottle of sweet almond oil with a black dropper cap, blank label, golden liquid"
gen prod-jojoba-oil 1024x1024 "A green glass bottle of jojoba oil with a brass cap, blank label, soft light"
gen prod-sunflower-oil 1024x1024 "A large clear glass bottle of golden cold pressed sunflower oil with a black cap, blank label"
gen prod-ritual-set 1024x1024 "A curated gift set arrangement with a honey jar, two soap bars and a small oil bottle on black stone"

# Editorial / ingredients
gen story-apiary 1344x768 "A misty forest apiary at golden hour, wooden beehives among tall trees, soft atmospheric haze, cinematic landscape"
gen ingredient-honeycomb 1024x1024 "Extreme macro of a golden honeycomb with thick raw honey dripping, backlit, amber glow"
gen ingredient-oats 1024x1024 "Overhead arrangement of rolled oats, dried lavender and almond kernels on dark slate, soft directional light"
gen lifestyle-stone 1344x768 "A minimalist stone bathroom ledge with handmade soap, a glass oil bottle and water droplets, morning light"

echo "done"
