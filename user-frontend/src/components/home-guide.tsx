import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { waNumber } from "@/lib/shop";

const questions = [
  [
    "Can I check a medicine that isn’t listed?",
    "Yes. The product categories give an overview of the range. Use the medicine search to prepare a request with the exact name and strength. The pharmacy checks stock directly.",
  ],
  [
    "When will I know the price?",
    "The pharmacy confirms availability and the total amount before packing your order. You can review the details before you agree to buy.",
  ],
  [
    "Does the pharmacy deliver to my street?",
    "Include your neighbourhood and PIN code in your enquiry. The team can then check delivery coverage before you share a full address.",
  ],
  [
    "Can I collect my order instead?",
    "Ask for counter pickup when you send your list. Wait for the pharmacy to confirm your order is ready before travelling.",
  ],
];

export function HomeGuide() {
  return (
    <>
      <section className="guide">
        <div className="shell info">
          <div className="shop-photo" aria-hidden="true" />
          <div>
            <p className="label">Ordering guide</p>
            <h2>
              Prepare your
              <br />
              medicine list
            </h2>
            <ol>
              <li>
                Copy the medicine name and strength from the pack or
                prescription.
              </li>
              <li>
                Add the quantity you need for each item, one item per line.
              </li>
              <li>
                Choose counter pickup or include your neighbourhood for local
                delivery.
              </li>
            </ol>
            <Link className="btn" href="/order">
              How to order <ArrowUpRight />
            </Link>
          </div>
        </div>
      </section>
      <section className="shell questions">
        <div>
          <p className="label">Frequently asked questions</p>
          <h2>Before you order</h2>
          <Link href="/contact" className="link">
            Contact the pharmacy <ArrowUpRight size={16} />
          </Link>
        </div>
        <div>
          {questions.map(([title, answer]) => (
            <details key={title} name="orders">
              <summary>
                {title}
                <Plus aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
          {!waNumber && (
            <details name="orders">
              <summary>
                Can I send my list online today?
                <Plus aria-hidden="true" />
              </summary>
              <p>
                WhatsApp ordering is currently unavailable. You can still
                prepare an enquiry on the search page and copy the text for
                later.
              </p>
            </details>
          )}
        </div>
      </section>
    </>
  );
}
