import { Suspense } from "react";
import { Collection, Loading, Lookbook } from "../../components/collection";
import { Campaign } from "../../components/campaign";
import { Studio } from "../../components/studio";
export default function Home() {
  return (
    <main>
      <Campaign />
      <section className="edit selection sample" id="edit">
        <p className="eyebrow">The collection</p>
        <h2>
          Summer <i>Edit</i>
        </h2>
        <Suspense fallback={<Loading />}>
          <Collection />
        </Suspense>
      </section>
      <Lookbook />
      <Studio />
    </main>
  );
}
