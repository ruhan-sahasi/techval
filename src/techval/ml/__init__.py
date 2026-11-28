"""The two-tower peer encoder and the machinery it is fitted and scored with.

``nn`` holds the numpy layers, their analytic gradients and the InfoNCE loss;
``features`` and ``text`` build the two towers' inputs; ``peer_labels`` reads the
labels out of DEF 14A proxies; ``encoder`` fits and ranks; ``evaluation`` scores
it walk-forward. Three rules govern all of it, because a model that breaks any
one of them is worse than no model in a valuation context.

**Point in time.** Every feature is built through a knowledge date, so a model
trained or scored at a past date sees only what had been filed by then. The
primitive is already in ``edgar.CompanyFacts``; nothing here may bypass it.

**A baseline it must beat.** The encoder reports the naive alternatives beside
itself: the popularity prior, which names the most-named companies for every
query, and plain cosine on each tower's raw inputs. A model that does not beat
its baseline is reported as not beating it, not quietly shipped.

**A model card.** Every fitted model carries what it was trained on, when, with
what features, and how it scored out of sample. An unauditable model has no
place beside a valuation whose every other number traces to a filing.
"""
