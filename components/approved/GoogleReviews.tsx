import { ReviewsCarousel } from '@/components/ReviewsCarousel';
import { GOOGLE_REVIEWS, P5_GOOGLE_REVIEWS_URL } from '@/shared/googleReviews';

/**
 * The two Google reviews of P5 Home Co, the parent company, shown beside the
 * request form (owner answer, 20 November 2026). Name, "Google review" and a
 * link to the profile; no stars, no rating count, no review schema. They slide
 * as one continuous row of same-size cards that open the whole review (owner,
 * 10 December 2026), the same component as p5homeco.com.
 */
export function GoogleReviews() {
  return (
    <section className="fr-reviews" aria-labelledby="fr-reviews-title">
      <p className="f-eyebrow" id="fr-reviews-title">GOOGLE REVIEWS OF P5 HOME CO, OUR PARENT COMPANY</p>
      <ReviewsCarousel
        reviews={GOOGLE_REVIEWS}
        profileUrl={P5_GOOGLE_REVIEWS_URL}
        source="Google review"
        label="Google reviews of P5 Home Co, our parent company"
      />
    </section>
  );
}
