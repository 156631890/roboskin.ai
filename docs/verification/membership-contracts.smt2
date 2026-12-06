; Run with z3 docs/verification/membership-contracts.smt2.
; Integer UTC milliseconds and nonnegative cents. These predicates model
; the inequalities used by reports.mjs, waffo.mjs and the delivery SQL.
(set-logic QF_LIA)
(declare-const cutoff Int)
(declare-const publication Int)
(declare-const now Int)
(declare-const attempt Int)
(declare-const first Int)
(declare-const boundary Int)
(declare-const last Int)
(declare-const charged Int)
(declare-const refunded Int)
(declare-const additional Int)

(define-fun admissible-age () Bool
  (and (<= cutoff publication) (< (- publication cutoff) 604800000)))
(define-fun visible-at ((clock Int)) Bool
  (and (<= publication clock) (> cutoff (- clock 604800000))))
(define-fun in-period ((start Int) (end Int) (clock Int)) Bool
  (and (<= start clock) (< clock end)))

(echo "1: old inclusive admission and strict visibility can disagree (sat)")
(push)
(assert (and (<= cutoff publication) (<= (- publication cutoff) 604800000)
             (not (visible-at publication))))
(check-sat)
(pop)

(echo "2: every admitted report is fresh at publication (unsat)")
(push)
(assert (and admissible-age (not (visible-at publication))))
(check-sat)
(pop)

(echo "3: a later visibility decision expires monotonically (unsat)")
(push)
(assert (and (<= publication first) (<= first last)
             (not (visible-at first)) (visible-at last)))
(check-sat)
(pop)

(echo "4: candidate selection agrees with the retry lease clock (unsat)")
(push)
(assert (distinct (<= attempt (- now 900000))
                  (not (< (- now attempt) 900000))))
(check-sat)
(pop)

(echo "5: adjacent billing periods never overlap (unsat)")
(push)
(assert (and (in-period first boundary now)
             (in-period boundary last now)))
(check-sat)
(pop)

(echo "6: a later nonnegative refund cannot restore a fully refunded period (unsat)")
(push)
(assert (and (> charged 0) (>= refunded charged) (>= additional 0)
             (< (+ refunded additional) charged)))
(check-sat)
(pop)
