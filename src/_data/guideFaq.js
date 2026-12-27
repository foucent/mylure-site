// /guide/ — reel selection, care and storage FAQ.
// Questions are grouped into two sections; every entry carries a stable anchor
// id, and the same content feeds the FAQPage JSON-LD emitted by guide.njk.

const groups = [
  {
    id: "choosing",
    title: "Choosing a reel and tackle",
    items: [
      {
        id: "faq-choose-reel-type",
        question: "How do I choose between a BFS, spinning and baitcasting reel for my fishing?",
        answer:
          "Match the reel class to lure weight, target species and water rather than to trends. BFS and ultralight baitcasting reels handle roughly 1–5 g lures on short, soft-tipped rods for bass, panfish and stream trout; spinning reels cover the widest range of light-to-medium lures, especially in wind and around cover; conventional baitcasting reels are the better fit for heavier lures, heavy cover and long casts at larger bass or pike. Also consider line type: braid with a leader suits baitcasting and vertical work, while straight fluorocarbon or monofilament remains simple on spinning gear. Confirm left- or right-hand retrieve before choosing a model."
      },
      {
        id: "faq-confirm-reel-specs",
        question: "How do I confirm the model, gear ratio, line capacity and retrieve side before ordering a reel?",
        answer:
          "Check the manufacturer's model code (not just the series name), the gear ratio and line retrieved per crank, the spool's stated capacity in the line you plan to use (look at both mm/m and lb/yd ratings), and whether the reel is left- or right-hand retrieve—some models are offered in both, others only one. Compare the exact code with the listing and, if anything is unclear, ask before paying; small differences in code often mean a different gear ratio, spool depth or handle side."
      },
      {
        id: "faq-reel-gift",
        question: "How do you pick fishing reel gear as a gift without guessing sizes?",
        answer:
          "Choose standard, widely compatible items—such as corrosion-resistant pliers, lip grippers, or well-defined reel classes—and confirm hand retrieve before buying."
      },
      {
        id: "faq-baitrunner-inshore",
        question: "What should you look for when choosing a Baitrunner spinning reel for inshore live bait fishing?",
        answer:
          "Prioritize smooth free-spool engagement, consistent drag startup, adequate line capacity, and sealed bearings for brackish or coastal conditions."
      },
      {
        id: "faq-offshore-trolling",
        question: "What matters most when choosing an offshore trolling reel setup?",
        answer:
          "Size the reel class and lever-drag range to your target pelagics, and pair it with a balanced rod action and backing system suited to sustained runs."
      },
      {
        id: "faq-offshore-jigging",
        question: "What pain points should you evaluate when selecting a heavy offshore saltwater jigging setup?",
        answer:
          "Check depth/line-counter reliability, grip comfort under load, smooth drag release, and saltwater-resistant finishes before committing to a build."
      },
      {
        id: "faq-bfs-bass",
        question: "How should you choose a BFS setup for bass fishing?",
        answer:
          "Focus on spool weight, braking control, and rod-to-reel balance so light lures load cleanly without constant backlashes."
      },
      {
        id: "faq-glide-bait",
        question: "What defines a glide bait, and what tackle and retrieve techniques work best for it?",
        answer:
          "A classic freshwater glide bait uses a two-section, single-hinge body (typically 4 to 7.5 inches) engineered to swim in a wide S-curve rather than a tight straight swim, whereas saltwater or estuary models often rely on single-jointed or internal weight-transfer designs to stay stable in current. Standard setups pair a 7'6\" to 7'8\" Moderate-action swimbait rod (rated around 1–4 oz) with a high-speed 200-size baitcasting reel (7.1:1 to 8.1:1) to pick up slack quickly. Use 17–20 lb fluorocarbon straight in clear water, or 50 lb braid with a heavy fluorocarbon or wire leader around cover and toothy predators. Effective retrieves include reel-chop cadences with 2–5 second pauses, horizontal rod sweeps, or letting river current swing the bait naturally; if fish follow without committing, try a quick speed burst or let the bait free-fall on slack line."
      },
      {
        id: "faq-braid-leader",
        question: "Why should I use a leader with braided main line?",
        answer:
          "Braided line offers superior strength-to-diameter ratio, casting distance, and near-zero stretch for bite detection, but it has low abrasion resistance against rocks, pilings, or sharp gill plates and is more visible underwater. Adding a fluorocarbon or monofilament leader protects against chafing and bite-offs, reduces line visibility to wary fish, and provides controlled shock absorption during sudden runs. Exact leader material, pound test, and length depend on water clarity, structure, and target species."
      },
      {
        id: "faq-fly-setup",
        question: "What are the core components of a fly fishing setup compared to conventional lure tackle?",
        answer:
          "Unlike conventional lure fishing where lure weight pulls thin line off the spool, fly fishing uses the weight of a thick, coated fly line to cast a nearly weightless artificial fly, with tackle matched by standardized line weights (#). A complete setup consists of a carbon-fiber fly rod (e.g., 7'0\"–8'0\" in #3–#4 for small streams, or 8'6\"–9'0\" in #6 for larger rivers and lakes), a balanced fly reel primarily for line storage and drag, a floating or sinking fly line, a tapered leader connected to a fine fluorocarbon or monofilament tippet (graded by \"X\" sizes, where higher numbers indicate thinner diameters), and dry flies or subsurface nymphs/streamers alongside stream tools like precision nippers and a lightweight fish gripper."
      }
    ]
  },
  {
    id: "care",
    title: "Care, storage and support",
    items: [
      {
        id: "faq-reel-stand",
        question: "What are the risks of placing a spinning reel directly on the ground when bank or surf fishing, and how does a reel stand help?",
        answer:
          "Laying a spinning reel flat on sand, gravel, or concrete allows fine grit and salt dust to stick to the main shaft, spool lip, and line roller bearing, which can accelerate gear wear once you start cranking. It also scratches the protective finish, exposing the metal body to saltwater corrosion. A reel stand threads directly into the handle cap side and elevates the reel roughly 35–55 mm off the ground while adding minimal weight (typically around 6.8–15 g). Many models also include O-ring seals to reduce moisture intrusion and a built-in lure keeper slot. If sand does get into your reel, stop cranking immediately and rinse the exterior gently with low-pressure fresh water rather than forcing the handle."
      },
      {
        id: "faq-saltwater-rinse",
        question: "How do you rinse and dry a reel after saltwater sessions?",
        answer:
          "Wipe down external surfaces with a lightly dampened cloth or low-pressure fresh water as recommended for your model, avoid blasting seals, and let it air-dry completely before storage."
      },
      {
        id: "faq-drag-line-check",
        question: "Should I back off the drag and check the line after every trip?",
        answer:
          "Yes. After each session, loosen the drag so the washers and spring are not left compressed, which helps prevent sticking and inconsistent startup next time. Run the braid or fluorocarbon between your fingers to feel for nicks, fuzziness or flat spots, check the last meter or two above the leader knot, and re-tie or cut back any damaged section. Also check the leader connection, guide inserts and the spool lip for grit before storing the reel."
      },
      {
        id: "faq-offseason-storage",
        question: "How should you maintain reels and lines during the off-season?",
        answer:
          "Inspect braided line for fraying, check line-counter accuracy if equipped, rinse off residue, and back off the drag so spring casts start smoothly."
      },
      {
        id: "faq-parts-manual",
        question: "How do you check a reel's parts diagram or manual before servicing?",
        answer:
          "Match the exact model code, year, and retrieve side to the official schematic or user manual so bearings, washers, and fasteners go back in their original order."
      }
    ]
  },
  {
    id: "ordering",
    title: "Inquiries, quotes and payment",
    items: [
      {
        id: "faq-no-online-payment",
        question: "Why is there no online payment or instant checkout?",
        answer:
          "Every order is checked by hand before payment. Stock, hand retrieve, options, shipping and the final price are confirmed in chat first, so the site does not take card details or charge you instantly. After you approve the quote, you pay by Wise, Alipay (Southeast Asia) or bank transfer using the payment details sent to you, then share the receipt or transaction reference for verification."
      },
      {
        id: "faq-check-quote",
        question: "How do I check that the final quote is correct?",
        answer:
          "Compare the quote with your inquiry number (for example ML-20261227-01) and check the item model, brand and type, hand retrieve (LH or RH), quantity, unit price, shipping cost, any payment fees and the final total. The market price on a card is a reference guide only; the quote sent in chat is what applies, and it is valid for 24–48 hours. If any line differs from what you asked for, tell me before paying."
      },
      {
        id: "faq-stock-price-change",
        question: "What happens if an item is out of stock or the price changes?",
        answer:
          "Quotes are valid for 24–48 hours because stock and market prices move. If the item is unavailable or the price changes before payment, I tell you first and offer the updated quote, a comparable alternative, a wait for restock or cancellation. Nothing is charged without your approval, and if payment has already been made and the order cannot be fulfilled, you receive a full refund."
      },
      {
        id: "faq-real-photo-confirm",
        question: "How does real-photo confirmation work before shipping?",
        answer:
          "For recolor and custom builds, and on request for in-stock gear, I send real photos of the actual reel and its options in chat or email before dispatch. You confirm the model, hand retrieve, color and hardware, finish condition and included accessories; the parcel ships only after you approve the photos, and tracking is shared where the route supports it."
      }
    ]
  }
];

const allItems = groups.flatMap((group) => group.items);
const faqJsonLd = JSON.stringify(
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  },
  null,
  2
);

export default {
  groups,
  faqJsonLd
};
