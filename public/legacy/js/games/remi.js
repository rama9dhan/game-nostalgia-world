(() => {
  'use strict';
/* =====================================================================
     AUTHENTIC INDONESIAN REMI CARD GAME ENGINE (1 TO 4 PLAYERS)
     - 52-Card Standard Deck (NO Jokers), 7 Cards Dealt per Player
     - Stock Pile + Top-3 Selectable Discard Pile (Immediate Meld + Above Cards to Hand)
     - SERI (2..10 Consecutive or J-Q-K Same Suit; NO Ace in Sequences)
     - KEMBANG / SET (3 or 4 of a Kind; Valid ONLY AFTER Player Has a SERI)
     - NO Laying Off (Melds Cannot Be Extended Once Placed)
     - Mandatory Final Discard & TUTUP REMI (10x Closing Card Value Bonus)
     ===================================================================== */

  const RM_CHAPTERS = [
    { id: 0, nameId: 'Meja Santai (1–10)', nameEn: 'Casual Table (1–10)', start: 1, end: 10 },
    { id: 1, nameId: 'Strategi Seri (11–20)', nameEn: 'Sequence Tactics (11–20)', start: 11, end: 20 },
    { id: 2, nameId: 'Meja Rame (21–30)', nameEn: 'Full Table (21–30)', start: 21, end: 30 },
    { id: 3, nameId: 'Taktik Kembang (31–40)', nameEn: 'Set Mastery (31–40)', start: 31, end: 40 },
    { id: 4, nameId: 'Master Remi (41–50)', nameEn: 'Remi Master (41–50)', start: 41, end: 50 }
  ];

  const NUM_RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10'];
  const PIC_RANKS = ['J', 'Q', 'K'];
  const ALL_RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const ALL_SUITS = ['H', 'D', 'C', 'S'];

  window.rmActiveChapter = window.rmActiveChapter || 0;
  const rmSetup = { type: 'bot', count: 2, aiDiff: 'normal', dealerMode: 'random', format: 'single' };

  /* =====================================================================
     1. PURE DETERMINISTIC INDONESIAN REMI RULESET & VALIDATION ENGINE
     ===================================================================== */
  function rmCardPointValue(rank) {
    if (rank === 'A') return 15;
    if (rank === 'J' || rank === 'Q' || rank === 'K') return 10;
    return 5; // 2 through 10 = 5 points each
  }

  function rmSuitSym(s) {
    return s === 'H' ? '' : (s === 'D' ? '' : (s === 'C' ? '' : ''));
  }

  function rmCardLabel(c) {
    return `${c.rank}${rmSuitSym(c.suit)}`;
  }

  function rmCreateDeck() {
    const deck = [];
    let uid = 1;
    for (const s of ALL_SUITS) {
      for (const r of ALL_RANKS) {
        deck.push({ uid: uid++, suit: s, rank: r, pts: rmCardPointValue(r) });
      }
    }
    return deck;
  }

  function rmShuffle(deck, rng = Math.random) {
    const a = deck.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function rmRankSortOrder(rank) {
    const idx = ALL_RANKS.indexOf(rank);
    return idx >= 0 ? idx : 99;
  }

  function rmSortCardsBySuit(cards) {
    const suitOrd = { S: 0, H: 1, C: 2, D: 3 };
    return cards.slice().sort((a, b) => (suitOrd[a.suit] - suitOrd[b.suit]) || (rmRankSortOrder(a.rank) - rmRankSortOrder(b.rank)));
  }

  function rmSortCardsByRank(cards) {
    const suitOrd = { S: 0, H: 1, C: 2, D: 3 };
    return cards.slice().sort((a, b) => (rmRankSortOrder(a.rank) - rmRankSortOrder(b.rank)) || (suitOrd[a.suit] - suitOrd[b.suit]));
  }

  /**
   * Validates a SERI (Sequence):
   * - At least 3 cards of the SAME suit.
   * - Either consecutive numbered cards within 2..10 (e.g. 2-3-4, 7-8-9-10),
   *   OR picture-card sequence J-Q-K of the same suit.
   * - Ace (A) CANNOT be used in any sequence (A-2-3, Q-K-A, K-A-2, J-Q-K-A all invalid).
   * - 10-J-Q and 9-10-J are INVALID.
   */
  function rmValidateSeri(cards) {
    if (!Array.isArray(cards) || cards.length < 3) return null;
    const suit = cards[0].suit;
    if (!ALL_SUITS.includes(suit)) return null;
    for (let i = 1; i < cards.length; i++) {
      if (cards[i].suit !== suit) return null;
    }
    if (cards.some(c => c.rank === 'A')) return null;

    const allNum = cards.every(c => NUM_RANKS.includes(c.rank));
    if (allNum) {
      const idxs = cards.map(c => NUM_RANKS.indexOf(c.rank)).sort((a, b) => a - b);
      for (let i = 1; i < idxs.length; i++) {
        if (idxs[i] !== idxs[i - 1] + 1) return null;
      }
      const ordered = idxs.map(ix => cards.find(c => NUM_RANKS.indexOf(c.rank) === ix));
      const pts = ordered.reduce((acc, c) => acc + rmCardPointValue(c.rank), 0);
      return { type: 'SERI', cards: ordered, points: pts };
    }

    const allPic = cards.every(c => PIC_RANKS.includes(c.rank));
    if (allPic && cards.length === 3) {
      const setR = new Set(cards.map(c => c.rank));
      if (setR.size === 3 && setR.has('J') && setR.has('Q') && setR.has('K')) {
        const ordered = ['J', 'Q', 'K'].map(rk => cards.find(c => c.rank === rk));
        const pts = ordered.reduce((acc, c) => acc + rmCardPointValue(c.rank), 0);
        return { type: 'SERI', cards: ordered, points: pts };
      }
    }

    return null;
  }

  /**
   * Validates a KEMBANG / SET:
   * - 3 or 4 cards of the SAME rank with distinct suits.
   * - Sets CAN include Aces.
   */
  function rmValidateSet(cards) {
    if (!Array.isArray(cards) || (cards.length !== 3 && cards.length !== 4)) return null;
    const rank = cards[0].rank;
    if (!ALL_RANKS.includes(rank)) return null;
    const suits = new Set();
    for (const c of cards) {
      if (c.rank !== rank) return null;
      if (suits.has(c.suit)) return null;
      suits.add(c.suit);
    }
    const ordered = rmSortCardsByRank(cards);
    const pts = ordered.reduce((acc, c) => acc + rmCardPointValue(c.rank), 0);
    return { type: 'KEMBANG', cards: ordered, points: pts };
  }

  /**
   * Validates a combination taking into account the Indonesian Remi rule:
   * A SET (Kembang) is NOT valid until the player has already made a valid SERI.
   */
  function rmValidateMeld(cards, hasSeri) {
    const seri = rmValidateSeri(cards);
    if (seri) return { valid: true, ...seri };
    const set = rmValidateSet(cards);
    if (set) {
      if (!hasSeri) {
        return { valid: false, reason: 'Kombinasi pertama wajib berupa SERI!' };
      }
      return { valid: true, ...set };
    }
    if (Array.isArray(cards) && cards.length >= 3 && cards.some(c => c.rank === 'A') && new Set(cards.map(c => c.suit)).size === 1) {
      return { valid: false, reason: 'Kartu As tidak boleh dipakai dalam Seri!' };
    }
    if (Array.isArray(cards) && cards.length >= 3 && new Set(cards.map(c => c.suit)).size === 1) {
      const rks = new Set(cards.map(c => c.rank));
      if ((rks.has('10') && rks.has('J')) || (rks.has('9') && rks.has('J'))) {
        return { valid: false, reason: '10-J-Q tidak sah! Seri gambar hanya J-Q-K.' };
      }
    }
    return { valid: false, reason: 'Pilih 3+ kartu Seri sesama jenis atau 3–4 kartu Kembang sama angka.' };
  }

  /**
   * Finds all valid combinations using a specific target discard card + at least 2 cards from `hand`,
   * subject to:
   * - If `hasSeri` is false, the resulting combination MUST be a SERI.
   * - After removing the used hand cards and adding `aboveCards` above the chosen discard card,
   *   the player must still have >= 1 card left in hand to discard!
   */
  function rmFindDiscardTakeOptions(hand, discardPile, depth, hasSeri) {
    if (!Array.isArray(discardPile) || depth < 0 || depth > 2 || depth >= discardPile.length) return [];
    const targetIdx = discardPile.length - 1 - depth;
    const targetCard = discardPile[targetIdx];
    const aboveCards = discardPile.slice(targetIdx + 1);
    const results = [];
    const n = hand.length;

    // 1. Check SERI combinations containing targetCard + >= 2 hand cards (same suit as targetCard)
    if (targetCard.rank !== 'A') {
      const sameSuitHand = [];
      for (let i = 0; i < n; i++) {
        if (hand[i].suit === targetCard.suit && hand[i].rank !== 'A') {
          sameSuitHand.push({ idx: i, card: hand[i] });
        }
      }
      const isPic = PIC_RANKS.includes(targetCard.rank);
      if (isPic) {
        const needed = PIC_RANKS.filter(r => r !== targetCard.rank);
        const c1 = sameSuitHand.find(x => x.card.rank === needed[0]);
        const c2 = sameSuitHand.find(x => x.card.rank === needed[1]);
        if (c1 && c2) {
          const remAfter = (n - 2) + aboveCards.length;
          if (remAfter >= 1) {
            const meld = rmValidateSeri([targetCard, c1.card, c2.card]);
            if (meld) {
              results.push({
                depth,
                targetCard,
                aboveCards,
                handIndices: [c1.idx, c2.idx].sort((a, b) => a - b),
                meldType: 'SERI',
                meldCards: meld.cards,
                points: meld.points
              });
            }
          }
        }
      } else {
        const tPos = NUM_RANKS.indexOf(targetCard.rank);
        const byPos = new Map();
        for (const item of sameSuitHand) {
          const p = NUM_RANKS.indexOf(item.card.rank);
          if (!byPos.has(p)) byPos.set(p, item);
        }
        for (let lo = 0; lo <= tPos; lo++) {
          for (let hi = Math.max(tPos, lo + 2); hi < NUM_RANKS.length; hi++) {
            let ok = true;
            const picked = [];
            for (let p = lo; p <= hi; p++) {
              if (p === tPos) continue;
              if (!byPos.has(p)) { ok = false; break; }
              picked.push(byPos.get(p));
            }
            if (!ok || picked.length < 2) continue;
            const remAfter = (n - picked.length) + aboveCards.length;
            if (remAfter < 1) continue;
            const meld = rmValidateSeri([targetCard, ...picked.map(x => x.card)]);
            if (meld) {
              results.push({
                depth,
                targetCard,
                aboveCards,
                handIndices: picked.map(x => x.idx).sort((a, b) => a - b),
                meldType: 'SERI',
                meldCards: meld.cards,
                points: meld.points
              });
            }
          }
        }
      }
    }

    // 2. Check KEMBANG (SET) combinations ONLY IF player already has a valid SERI!
    if (hasSeri) {
      const sameRank = [];
      for (let i = 0; i < n; i++) {
        if (hand[i].rank === targetCard.rank && hand[i].suit !== targetCard.suit) {
          sameRank.push({ idx: i, card: hand[i] });
        }
      }
      const uniqueBySuit = [];
      const seenSuits = new Set([targetCard.suit]);
      for (const item of sameRank) {
        if (!seenSuits.has(item.card.suit)) {
          seenSuits.add(item.card.suit);
          uniqueBySuit.push(item);
        }
      }
      if (uniqueBySuit.length >= 2) {
        for (let i = 0; i < uniqueBySuit.length; i++) {
          for (let j = i + 1; j < uniqueBySuit.length; j++) {
            const picked = [uniqueBySuit[i], uniqueBySuit[j]];
            if ((n - 2) + aboveCards.length >= 1) {
              const meld = rmValidateSet([targetCard, picked[0].card, picked[1].card]);
              if (meld) {
                results.push({
                  depth,
                  targetCard,
                  aboveCards,
                  handIndices: [picked[0].idx, picked[1].idx].sort((a, b) => a - b),
                  meldType: 'KEMBANG',
                  meldCards: meld.cards,
                  points: meld.points
                });
              }
            }
          }
        }
        if (uniqueBySuit.length === 3 && (n - 3) + aboveCards.length >= 1) {
          const meld = rmValidateSet([targetCard, ...uniqueBySuit.map(x => x.card)]);
          if (meld) {
            results.push({
              depth,
              targetCard,
              aboveCards,
              handIndices: uniqueBySuit.map(x => x.idx).sort((a, b) => a - b),
              meldType: 'KEMBANG',
              meldCards: meld.cards,
              points: meld.points
            });
          }
        }
      }
    }

    results.sort((a, b) => {
      const abovePenaltyA = a.aboveCards.reduce((s, c) => s + rmCardPointValue(c.rank), 0);
      const abovePenaltyB = b.aboveCards.reduce((s, c) => s + rmCardPointValue(c.rank), 0);
      return (b.points - abovePenaltyB) - (a.points - abovePenaltyA);
    });
    return results;
  }

  function rmFindAllHandMelds(hand, hasSeri) {
    const melds = [];
    for (const s of ALL_SUITS) {
      const suitCards = hand.map((c, idx) => ({ c, idx })).filter(x => x.c.suit === s && x.c.rank !== 'A');
      const j = suitCards.find(x => x.c.rank === 'J');
      const q = suitCards.find(x => x.c.rank === 'Q');
      const k = suitCards.find(x => x.c.rank === 'K');
      if (j && q && k) {
        const m = rmValidateSeri([j.c, q.c, k.c]);
        if (m) melds.push({ type: 'SERI', indices: [j.idx, q.idx, k.idx].sort((a, b) => a - b), cards: m.cards, points: m.points });
      }
      const byPos = new Map();
      for (const x of suitCards) {
        const p = NUM_RANKS.indexOf(x.c.rank);
        if (p >= 0 && !byPos.has(p)) byPos.set(p, x);
      }
      for (let lo = 0; lo < NUM_RANKS.length; lo++) {
        for (let hi = lo + 2; hi < NUM_RANKS.length; hi++) {
          let ok = true;
          const items = [];
          for (let p = lo; p <= hi; p++) {
            if (!byPos.has(p)) { ok = false; break; }
            items.push(byPos.get(p));
          }
          if (ok) {
            const m = rmValidateSeri(items.map(x => x.c));
            if (m) melds.push({ type: 'SERI', indices: items.map(x => x.idx).sort((a, b) => a - b), cards: m.cards, points: m.points });
          }
        }
      }
    }
    if (hasSeri) {
      for (const r of ALL_RANKS) {
        const sameR = hand.map((c, idx) => ({ c, idx })).filter(x => x.c.rank === r);
        const uniq = [];
        const seen = new Set();
        for (const x of sameR) {
          if (!seen.has(x.c.suit)) { seen.add(x.c.suit); uniq.push(x); }
        }
        if (uniq.length >= 3) {
          for (let i = 0; i < uniq.length; i++) {
            for (let j = i + 1; j < uniq.length; j++) {
              for (let k = j + 1; k < uniq.length; k++) {
                const items = [uniq[i], uniq[j], uniq[k]];
                const m = rmValidateSet(items.map(x => x.c));
                if (m) melds.push({ type: 'KEMBANG', indices: items.map(x => x.idx).sort((a, b) => a - b), cards: m.cards, points: m.points });
              }
            }
          }
          if (uniq.length === 4) {
            const m = rmValidateSet(uniq.map(x => x.c));
            if (m) melds.push({ type: 'KEMBANG', indices: uniq.map(x => x.idx).sort((a, b) => a - b), cards: m.cards, points: m.points });
          }
        }
      }
    }
    return melds;
  }

  function rmComputeRoundScores(players, closingSeat = -1, closingCard = null) {
    return players.map((p, idx) => {
      const meldPts = (p.melds || []).reduce((sum, m) => {
        return sum + m.cards.reduce((s, c) => s + rmCardPointValue(c.rank), 0);
      }, 0);
      const deadwoodPts = (p.hand || []).reduce((sum, c) => sum + rmCardPointValue(c.rank), 0);
      const closingBonus = (idx === closingSeat && closingCard) ? (10 * rmCardPointValue(closingCard.rank)) : 0;
      const roundScore = meldPts - deadwoodPts + closingBonus;
      return {
        seat: idx,
        name: p.name,
        meldPts,
        deadwoodPts,
        closingBonus,
        roundScore,
        closed: idx === closingSeat && !!closingCard
      };
    });
  }

  /* =====================================================================
     2. GENUINE INDONESIAN REMI AI ENGINE (EASY / NORMAL / HARD)
     ===================================================================== */
  function rmCardSynergyScore(card, hand, visibleCounts) {
    let syn = 0;
    const sameRank = hand.filter(c => c !== card && c.rank === card.rank && c.suit !== card.suit).length;
    if (sameRank >= 2) syn += 18;
    else if (sameRank === 1) {
      const deadCopies = visibleCounts[card.rank] || 0;
      syn += deadCopies >= 2 ? 2 : 8;
    }

    if (card.rank !== 'A') {
      const isPic = PIC_RANKS.includes(card.rank);
      if (isPic) {
        const others = PIC_RANKS.filter(r => r !== card.rank);
        const has1 = hand.some(c => c.suit === card.suit && c.rank === others[0]);
        const has2 = hand.some(c => c.suit === card.suit && c.rank === others[1]);
        if (has1 && has2) syn += 24;
        else if (has1 || has2) syn += 9;
      } else {
        const p = NUM_RANKS.indexOf(card.rank);
        const hasM2 = p >= 2 && hand.some(c => c.suit === card.suit && NUM_RANKS.indexOf(c.rank) === p - 2);
        const hasM1 = p >= 1 && hand.some(c => c.suit === card.suit && NUM_RANKS.indexOf(c.rank) === p - 1);
        const hasP1 = p + 1 < NUM_RANKS.length && hand.some(c => c.suit === card.suit && NUM_RANKS.indexOf(c.rank) === p + 1);
        const hasP2 = p + 2 < NUM_RANKS.length && hand.some(c => c.suit === card.suit && NUM_RANKS.indexOf(c.rank) === p + 2);
        if ((hasM1 && hasP1) || (hasM2 && hasM1) || (hasP1 && hasP2)) syn += 24;
        else if (hasM1 || hasP1) syn += 10;
        else if (hasM2 || hasP2) syn += 5;
      }
    }
    return syn;
  }

  function rmAiChooseDraw(player, stockLen, discardPile, diff = 'normal') {
    const allOpts = [];
    const maxDepth = Math.min(2, discardPile.length - 1);
    for (let d = 0; d <= maxDepth; d++) {
      const opts = rmFindDiscardTakeOptions(player.hand, discardPile, d, player.hasSeri);
      allOpts.push(...opts);
    }

    if (allOpts.length > 0) {
      let bestOpt = null;
      let bestVal = -999;
      for (const opt of allOpts) {
        const aboveCost = opt.aboveCards.reduce((s, c) => s + rmCardPointValue(c.rank), 0);
        const remCount = (player.hand.length - opt.handIndices.length) + opt.aboveCards.length;
        let val = opt.points - aboveCost * 0.75;
        if (!player.hasSeri && opt.meldType === 'SERI') val += 14;
        if (remCount === 1) val += 85;
        if (bestOpt === null || val > bestVal) {
          bestVal = val;
          bestOpt = opt;
        }
      }

      if (bestOpt) {
        if (stockLen === 0) return { action: 'take-discard', option: bestOpt };
        if (diff === 'easy') {
          if (Math.random() < 0.55 && bestVal > -5) return { action: 'take-discard', option: bestOpt };
        } else if (diff === 'normal') {
          if (bestVal >= -4) return { action: 'take-discard', option: bestOpt };
        } else {
          if (bestVal >= -2) return { action: 'take-discard', option: bestOpt };
        }
      }
    }

    if (stockLen > 0) return { action: 'draw-stock' };
    return { action: 'exhaust-end' };
  }

  function rmAiPlanTurn(player, allPlayers, discardPile, diff = 'normal') {
    const plannedMelds = [];
    let simHand = player.hand.slice();
    let simHasSeri = !!player.hasSeri;

    while (simHand.length >= 4) {
      const candidates = rmFindAllHandMelds(simHand, simHasSeri).filter(m => (simHand.length - m.indices.length) >= 1);
      if (!candidates.length) break;

      candidates.sort((a, b) => {
        if (!simHasSeri && a.type !== b.type) return a.type === 'SERI' ? -1 : 1;
        const remA = simHand.length - a.indices.length;
        const remB = simHand.length - b.indices.length;
        if (remA === 1 && remB === 1) {
          const leftA = simHand.find((_, idx) => !a.indices.includes(idx));
          const leftB = simHand.find((_, idx) => !b.indices.includes(idx));
          return (leftB ? rmCardPointValue(leftB.rank) : 0) - (leftA ? rmCardPointValue(leftA.rank) : 0);
        }
        return b.points - a.points;
      });

      const pick = candidates[0];
      if (diff === 'easy' && plannedMelds.length >= 1 && Math.random() < 0.45) break;

      plannedMelds.push(pick.cards.map(c => c.uid));
      const usedSet = new Set(pick.indices);
      simHand = simHand.filter((_, idx) => !usedSet.has(idx));
      if (pick.type === 'SERI') simHasSeri = true;
    }

    if (simHand.length === 1) {
      return { meldUidLists: plannedMelds, discardUid: simHand[0].uid, isClosing: true };
    }

    const visibleCounts = {};
    for (const c of discardPile) visibleCounts[c.rank] = (visibleCounts[c.rank] || 0) + 1;
    for (const pl of allPlayers) {
      for (const m of (pl.melds || [])) {
        for (const c of m.cards) visibleCounts[c.rank] = (visibleCounts[c.rank] || 0) + 1;
      }
    }

    if (diff === 'easy') {
      const scored = simHand.map(c => ({
        uid: c.uid,
        keep: rmCardSynergyScore(c, simHand, visibleCounts) - rmCardPointValue(c.rank) * 0.4 + (Math.random() * 14)
      }));
      scored.sort((a, b) => a.keep - b.keep);
      return { meldUidLists: plannedMelds, discardUid: scored[0].uid, isClosing: false };
    }

    const topRecent = discardPile.slice(-3);
    const scored = simHand.map(c => {
      const syn = rmCardSynergyScore(c, simHand, visibleCounts);
      const pts = rmCardPointValue(c.rank);
      let danger = 0;
      if (diff === 'hard') {
        for (const rc of topRecent) {
          if (rc.rank === c.rank) danger -= 3;
          if (rc.suit === c.suit && Math.abs(rmRankSortOrder(rc.rank) - rmRankSortOrder(c.rank)) === 1) danger += 4;
        }
      }
      const keepScore = syn - pts * 0.85 + danger + (diff === 'normal' ? Math.random() * 3.5 : Math.random() * 0.8);
      return { uid: c.uid, keepScore };
    });
    scored.sort((a, b) => a.keepScore - b.keepScore);
    return { meldUidLists: plannedMelds, discardUid: scored[0].uid, isClosing: false };
  }

  /* =====================================================================
     3. 50 BALANCED LEVELS + MENU + STATE + CANVAS RENDERER + ANIMATIONS
     ===================================================================== */
  function rmBuildLevelSpec(lvl) {
    const n = Math.max(1, Math.min(RM_TOTAL_LEVELS, lvl));
    const en = typeof settings !== 'undefined' && settings.lang === 'en';
    if (n <= 5)  return { level: n, bots: 1, aiDiff: 'easy',   goalType: 'rounds', maxRounds: 1, targetPts: 0,   desc: en ? 'Win 1 round on points against 1 Bot' : 'Menang skor 1 ronde melawan 1 Bot' };
    if (n <= 10) return { level: n, bots: 1, aiDiff: 'normal', goalType: 'pts',    maxRounds: 5, targetPts: 80,  desc: en ? 'Reach 80 points first against 1 Bot' : 'Capai 80 poin lebih dulu melawan 1 Bot' };
    if (n <= 15) return { level: n, bots: 2, aiDiff: 'normal', goalType: 'rounds', maxRounds: 2, targetPts: 0,   desc: en ? 'Lead total points over 2 rounds vs 2 Bots' : 'Unggul total poin dalam 2 ronde vs 2 Bot' };
    if (n <= 20) return { level: n, bots: 2, aiDiff: 'normal', goalType: 'tutup',  maxRounds: 4, targetPts: 0,   desc: en ? 'Close the round (Tutup Remi) once to win!' : 'Tutup Remi 1 kali buat menangin meja!' };
    if (n <= 25) return { level: n, bots: 2, aiDiff: 'normal', goalType: 'pts',    maxRounds: 6, targetPts: 130, desc: en ? 'Reach 130 points against 2 Bots' : 'Capai 130 poin melawan 2 Bot' };
    if (n <= 30) return { level: n, bots: 3, aiDiff: 'normal', goalType: 'rounds', maxRounds: 2, targetPts: 0,   desc: en ? 'Lead total points at a 4-player table (2 rounds)' : 'Unggul total poin di meja 4 pemain (2 ronde)' };
    if (n <= 35) return { level: n, bots: 3, aiDiff: 'hard',   goalType: 'pts',    maxRounds: 6, targetPts: 150, desc: en ? 'Score 150 points against 3 tactical Bots' : 'Raih 150 poin melawan 3 Bot taktis' };
    if (n <= 40) return { level: n, bots: 2, aiDiff: 'hard',   goalType: 'tutup',  maxRounds: 4, targetPts: 0,   desc: en ? 'Close the round (Tutup Remi) vs 2 Expert Bots!' : 'Tutup Remi melawan 2 Bot Jago!' };
    if (n <= 45) return { level: n, bots: 3, aiDiff: 'hard',   goalType: 'rounds', maxRounds: 3, targetPts: 0,   desc: en ? 'Highest total points in 3 rounds vs 3 Bots' : 'Juara poin tertinggi dalam 3 ronde vs 3 Bot' };
    return { level: n, bots: 3, aiDiff: 'hard', goalType: 'pts', maxRounds: 8, targetPts: 200, desc: en ? 'Master Challenge: Reach 200 points vs 3 Bots!' : 'Tantangan Master: Capai 200 poin vs 3 Bot!' };
  }

  const rmCanvas = document.getElementById('remi-canvas');
  const rmCtx = rmCanvas ? rmCanvas.getContext('2d', { alpha: false }) : null;
  const rmView = { w: 360, h: 640, dpr: 1 };

  const rm = {
    mode: 'level',
    level: 1,
    spec: null,
    aiDiff: 'normal',
    format: 'single',
    phase: 'idle', // 'dealing' | 'curtain' | 'draw' | 'meld-discard' | 'anim' | 'bot-think' | 'round-over' | 'ended' | 'paused'
    turnStage: 'draw', // 'draw' | 'meld'
    phaseBeforePause: 'draw',
    roundNum: 1,
    dealerSeat: 0,
    turnSeat: 0,
    players: [],
    stock: [],
    discard: [],
    selectedUids: new Set(),
    selectedDiscardDepth: -1,
    cachedDiscardOpts: [],
    tutupCount: 0,
    endlessStreak: 0,
    dealT: 0,
    revealT: 1,
    flyAnims: [],
    popTexts: [],
    particles: [],
    bannerText: '',
    bannerSub: '',
    bannerCol: '#fde047',
    bannerAnimT: 0,
    statusNote: '',
    botTimer: 0,
    pendingMatchEnd: null,
    matchEndTimer: 0,
    handRects: [],
    sortRects: [],
    stockRect: null,
    discardRects: [],
    time: 0,
    _flySeq: 0
  };

  function rmGetSkin() {
    return RM_SKINS.find(s => s.id === settings.rmSkinId) || RM_SKINS[0];
  }

  function rmHumanCount() {
    return rm.players.filter(p => p.isHuman).length;
  }

  function rmActiveViewerSeat() {
    if (rmHumanCount() > 1 && rm.players[rm.turnSeat]?.isHuman) return rm.turnSeat;
    return 0;
  }

  function rmResize() {
    if (!rmCanvas) return;
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    const dpr = getTargetDpr();
    rmView.w = w; rmView.h = h; rmView.dpr = dpr;
    rmCanvas.width = Math.round(w * dpr);
    rmCanvas.height = Math.round(h * dpr);
  }

  function renderRemiMenu() {
    const bank = document.getElementById('rm-bank-stars');
    if (bank) bank.textContent = String(getAvailableStars());
    const pt = document.getElementById('rmm-progress-title');
    if (pt) pt.textContent = `Level ${meta.rmLevels.highestUnlocked} / ${RM_TOTAL_LEVELS}`;
    const ps = document.getElementById('rmm-progress-stars');
    if (ps) ps.textContent = settings.lang === 'en' ? ` ${get_rm_Stars()} / ${RM_TOTAL_LEVELS * 3} Stars` : ` ${get_rm_Stars()} / ${RM_TOTAL_LEVELS * 3} Bintang`;
    const btnC = document.getElementById('btn-rmm-continue');
    if (btnC) btnC.textContent = settings.lang === 'en' ? 'Solo Play' : 'Main Sendiri';

    const db = document.getElementById('rm-daily-badge');
    if (db) {
      const done = isDailyDone('remi');
      db.textContent = done ? (settings.lang === 'en' ? 'Done ' : 'Selesai ') : '+3 ';
      db.classList.toggle('done', done);
    }
    const eb = document.getElementById('rm-endless-badge');
    if (eb) eb.textContent = `Streak ${meta.rmEndless.bestStreak || 0}`;

    const sk = rmGetSkin();
    const sn = document.getElementById('rmm-skin-name');
    if (sn) sn.textContent = settings.lang === 'en' ? (sk.nameEn || sk.nameId) : sk.nameId;
    renderShopDots('rmm-skin-dots', RM_SKINS, 'rmskin', settings.rmSkinId, 'rmSkinId', 'rmm-skin-name', renderRemiMenu);

    const cTabs = document.getElementById('rm-chapter-tabs');
    if (cTabs) {
      cTabs.innerHTML = '';
      RM_CHAPTERS.forEach(ch => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `chapter-tab${ch.id === rmActiveChapter ? ' active' : ''}`;
        b.textContent = settings.lang === 'en' ? (ch.nameEn || ch.nameId) : ch.nameId;
        b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); rmActiveChapter = ch.id; renderRemiMenu(); });
        cTabs.appendChild(b);
      });
    }

    const grid = document.getElementById('rm-level-grid');
    if (grid) {
      grid.innerHTML = '';
      const ch = RM_CHAPTERS[rmActiveChapter] || RM_CHAPTERS[0];
      for (let lvl = ch.start; lvl <= ch.end; lvl++) {
        const unlocked = settings.unlockAll || lvl <= meta.rmLevels.highestUnlocked;
        const stars = Number(meta.rmLevels.stars[lvl]) || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `lvl-btn${lvl === meta.rmLevels.highestUnlocked ? ' current' : ''}${unlocked ? '' : ' locked'}`;
        btn.innerHTML = unlocked
          ? `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${'<span class="on"></span>'.repeat(stars)}${''.repeat(3 - stars)}</span>`
          : `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:1em;height:1em;vertical-align:-0.12em" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
        if (unlocked) {
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch('level', lvl); });
        }
        grid.appendChild(btn);
      }
    }
    rmSyncSetupUI();
  }

  function rmSyncSetupUI() {
    const isPvp = rmSetup.type === 'pvp';
    document.querySelectorAll('#rm-free-type-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.rmType === rmSetup.type));
    document.querySelectorAll('#rm-count-row .cg-opt-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.rmCnt) === rmSetup.count));
    document.querySelectorAll('#rm-ai-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.rmAi === rmSetup.aiDiff));
    document.querySelectorAll('#rm-dealer-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.rmDealer === rmSetup.dealerMode));
    document.querySelectorAll('#rm-fmt-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.rmFmt === rmSetup.format));

    const enRm = typeof settings !== 'undefined' && settings.lang === 'en';
    const c2 = document.getElementById('rm-cnt-2'), c3 = document.getElementById('rm-cnt-3'), c4 = document.getElementById('rm-cnt-4');
    if (c2) c2.textContent = isPvp ? (enRm ? '2 Players' : '2 Pemain') : (enRm ? '2 Seats' : '2 Kursi');
    if (c3) c3.textContent = isPvp ? (enRm ? '3 Players' : '3 Pemain') : (enRm ? '3 Seats' : '3 Kursi');
    if (c4) c4.textContent = isPvp ? (enRm ? '4 Players' : '4 Pemain') : (enRm ? '4 Seats' : '4 Kursi');
    const s2 = document.getElementById('rm-cnt-2-sub'), s3 = document.getElementById('rm-cnt-3-sub'), s4 = document.getElementById('rm-cnt-4-sub');
    if (s2) s2.textContent = isPvp ? (enRm ? '1 vs 1 Duel' : 'Duel 1 vs 1') : (enRm ? 'You vs 1 Bot' : 'Kamu vs 1 Bot');
    if (s3) s3.textContent = isPvp ? (enRm ? '3-Player Fun' : 'Seru Bertiga') : (enRm ? 'You vs 2 Bots' : 'Kamu vs 2 Bot');
    if (s4) s4.textContent = isPvp ? (enRm ? 'Full 4-Player' : 'Rame Berempat') : (enRm ? 'You vs 3 Bots' : 'Kamu vs 3 Bot');

    const aiLbl = document.getElementById('rm-ai-lbl');
    const aiRow = document.getElementById('rm-ai-row');
    if (aiLbl) aiLbl.style.display = isPvp ? 'none' : '';
    if (aiRow) aiRow.style.display = isPvp ? 'none' : '';

    for (let i = 1; i <= 4; i++) {
      const inp = document.getElementById(`rm-inp-p${i}`);
      if (!inp) continue;
      const show = i === 1 || (isPvp && i <= rmSetup.count);
      inp.style.display = show ? 'block' : 'none';
    }
  }

  function rmUpdateHud() {
    const tag = document.getElementById('rm-hud-tag');
    const en = typeof settings !== 'undefined' && settings.lang === 'en';
    if (tag) {
      if (rm.mode === 'level') tag.textContent = `LVL ${rm.level}`;
      else if (rm.mode === 'daily') tag.textContent = en ? 'DAILY' : 'HARIAN';
      else if (rm.mode === 'endless') tag.textContent = `STREAK ${rm.endlessStreak}`;
      else if (rm.mode === 'free-pvp') tag.textContent = `REMI • ${rm.players.length}P`;
      else tag.textContent = 'REMI';
    }
    const rv = document.getElementById('rm-round-val');
    const sv = document.getElementById('rm-score-val');
    const rl = document.getElementById('rm-lbl-round');
    const sl = document.getElementById('rm-lbl-score');
    if (rl) rl.textContent = en ? 'Round' : 'Ronde';
    if (rv) rv.textContent = String(rm.roundNum);
    const me = rm.players[rmActiveViewerSeat()] || rm.players[0];
    if (rm.mode === 'endless') {
      if (sl) sl.textContent = 'Streak';
      if (sv) sv.textContent = String(rm.endlessStreak);
    } else {
      if (sl) sl.textContent = en ? 'Total Pts' : 'Total Poin';
      if (sv) sv.textContent = String(me ? me.totalPoints : 0);
    }
  }

  function rmGetSelectedCards(player) {
    if (!player) return [];
    return player.hand.filter(c => rm.selectedUids.has(c.uid));
  }

  function rmUpdateDock() {
    const b1 = document.getElementById('btn-rm-action-primary');
    const b2 = document.getElementById('btn-rm-action-secondary');
    if (!b1 || !b2) return;
    b1.className = 'rm-act-btn hidden';
    b2.className = 'rm-act-btn secondary hidden';

    const en = typeof settings !== 'undefined' && settings.lang === 'en';
    if (rm.phase === 'curtain') {
      const pl = rm.players[rm.turnSeat];
      b1.textContent = en ? `Reveal ${pl ? pl.name + "'s" : ''} Cards` : `Buka Kartu ${pl ? pl.name : ''}`;
      b1.classList.remove('hidden');
      return;
    }

    if (rm.phase === 'round-over') {
      if (rm.matchEndTimer > 0 || rm.pendingMatchEnd) return;
      b1.textContent = rm.mode === 'endless'
        ? (en ? 'Next Round ' : 'Ronde Berikutnya ')
        : (en ? 'Continue Round ' : 'Lanjut Ronde ');
      b1.classList.remove('hidden');
      return;
    }

    const curPl = rm.players[rm.turnSeat];
    if (!curPl || !curPl.isHuman) return;

    if (rm.phase === 'draw') {
      if (rm.selectedDiscardDepth >= 0) {
        const opt = rm.cachedDiscardOpts.find(o => o.depth === rm.selectedDiscardDepth);
        if (opt) {
          b1.textContent = en ? `Take & Meld ${opt.meldType} (+${opt.points})` : `Ambil & Turunkan ${opt.meldType} (+${opt.points})`;
          b1.classList.add('meld-btn');
          b1.classList.remove('hidden');
          b2.textContent = en ? 'Cancel' : 'Batal';
          b2.classList.remove('hidden');
          return;
        }
      }
      if (rm.stock.length > 0) {
        b1.textContent = en ? `Draw Stock (${rm.stock.length})` : `Ambil Tumpukan (${rm.stock.length})`;
        b1.classList.remove('hidden');
      } else {
        b1.textContent = en ? 'Stock Empty • End Round' : 'Tumpukan Habis • Akhiri Ronde';
        b1.classList.add('discard-btn');
        b1.classList.remove('hidden');
      }
      return;
    }

    if (rm.phase === 'meld-discard') {
      const sel = rmGetSelectedCards(curPl);
      if (sel.length >= 3) {
        const res = rmValidateMeld(sel, curPl.hasSeri);
        const remAfter = curPl.hand.length - sel.length;
        if (res.valid && remAfter >= 1) {
          b1.textContent = en ? `Meld ${res.type} (+${res.points} pts)` : `Turunkan ${res.type} (+${res.points} poin)`;
          b1.classList.add('meld-btn');
          b1.classList.remove('hidden');
          b2.textContent = en ? 'Clear Selection' : 'Batal Pilih';
          b2.classList.remove('hidden');
        }
      } else if (sel.length === 1) {
        const card = sel[0];
        if (curPl.hand.length === 1 && curPl.hasSeri && curPl.melds.length >= 1) {
          const bonus = 10 * rmCardPointValue(card.rank);
          b1.textContent = `TUTUP REMI! (+${bonus} Bonus)`;
          b1.classList.add('close-btn');
          b1.classList.remove('hidden');
        } else {
          b1.textContent = en ? `Discard ${rmCardLabel(card)}` : `Buang ${rmCardLabel(card)}`;
          b1.classList.add('discard-btn');
          b1.classList.remove('hidden');
        }
      }
    }
  }

  /* =====================================================================
     4. MATCH & ROUND LIFECYCLE
     ===================================================================== */
  function startRemiMatch(mode = 'level', level = 1, customCfg = null) {
    closeOverlays();
    currentGameId = 'remi';
    rm.mode = mode;
    rm.level = level;
    rm.roundNum = 1;
    rm.tutupCount = 0;
    rm.endlessStreak = 0;
    rm.particles = [];
    rm.flyAnims = [];
    rm.popTexts = [];
    rm.bannerText = '';
    rm.bannerSub = '';
    rm.statusNote = '';
    rm.pendingMatchEnd = null;
    rm.matchEndTimer = 0;

    const botNames = ['Bot 1', 'Bot 2', 'Bot 3'];
    const soloName = (settings.playerName || '').trim() || (settings.lang === 'en' ? 'You' : 'Kamu');
    const cNames = (customCfg && Array.isArray(customCfg.names))
      ? customCfg.names
      : (mode === 'free-pvp' && !(customCfg && customCfg.fromSetup) && Array.isArray(rm.customNames) ? rm.customNames : null);
    rm.customNames = (mode === 'free-pvp' && cNames) ? cNames.slice() : null;
    const p1Name = (cNames && cNames[0]) || (document.getElementById('rm-inp-p1')?.value || '').trim() || soloName;
    const players = [];

    if (mode === 'level') {
      rm.spec = rmBuildLevelSpec(level);
      rm.aiDiff = rm.spec.aiDiff;
      rm.format = 'level';
      players.push({ name: soloName, isHuman: true, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      for (let i = 0; i < rm.spec.bots; i++) {
        players.push({ name: botNames[i], isHuman: false, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      }
    } else if (mode === 'daily') {
      const seed = getDailySeed(91);
      const bots = 1 + (seed % 3);
      rm.spec = { level: 0, bots, aiDiff: 'normal', goalType: 'pts', maxRounds: 5, targetPts: 120, desc: settings.lang === 'en' ? `Daily Challenge: Reach 120 pts vs ${bots} Bots` : `Tantangan Harian: Capai 120 poin vs ${bots} Bot` };
      rm.aiDiff = 'normal';
      rm.format = 'daily';
      players.push({ name: soloName, isHuman: true, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      for (let i = 0; i < bots; i++) {
        players.push({ name: botNames[i], isHuman: false, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      }
    } else if (mode === 'endless') {
      rm.spec = { level: 0, bots: 2, aiDiff: 'normal', goalType: 'endless', maxRounds: 999, targetPts: 0, desc: settings.lang === 'en' ? 'Win every round without losing!' : 'Menangin tiap ronde tanpa kalah!' };
      rm.aiDiff = 'normal';
      rm.format = 'endless';
      players.push({ name: soloName, isHuman: true, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      players.push({ name: botNames[0], isHuman: false, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      players.push({ name: botNames[1], isHuman: false, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
    } else if (mode === 'free-pvp') {
      const cnt = Math.max(2, Math.min(4, (customCfg && customCfg.count) || rmSetup.count || 2));
      rm.format = (customCfg && customCfg.format) || rmSetup.format || 'single';
      rm.aiDiff = 'normal';
      rm.spec = null;
      for (let i = 0; i < cnt; i++) {
        const raw = (cNames && cNames[i]) || (document.getElementById(`rm-inp-p${i + 1}`)?.value || '').trim();
        const nm = raw || (i === 0 ? soloName : (settings.lang === 'en' ? `Player ${i + 1}` : `Pemain ${i + 1}`));
        players.push({ name: nm, isHuman: true, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      }
    } else {
      const cnt = Math.max(2, Math.min(4, (customCfg && customCfg.count) || rmSetup.count || 2));
      rm.format = (customCfg && customCfg.format) || rmSetup.format || 'single';
      rm.aiDiff = (customCfg && customCfg.aiDiff) || rmSetup.aiDiff || 'normal';
      rm.spec = null;
      players.push({ name: p1Name, isHuman: true, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      for (let i = 1; i < cnt; i++) {
        players.push({ name: botNames[i - 1], isHuman: false, hand: [], melds: [], hasSeri: false, totalPoints: 0, lastRoundScore: 0, lastMeldPts: 0, lastDeadwoodPts: 0, lastClosingBonus: 0, roundsWon: 0 });
      }
    }

    rm.players = players;

    if ((mode === 'free-bot' || mode === 'free-pvp') && rmSetup.dealerMode === 'p1') {
      rm.dealerSeat = 0;
    } else {
      rm.dealerSeat = Math.floor(Math.random() * players.length);
    }

    showView('remi');
    rmResize();
    rmStartRound();

    if (typeof gnCoachMaybeStart === 'function' && gnCoachMaybeStart('remi')) {
    } else if (rm.mode === 'level' && rm.spec) {
      rm.statusNote = `Level ${rm.level}: ${rm.spec.desc}`;
    }
  }

  function rmStartRound() {
    if (rm.roundNum > 1) {
      let minPts = Infinity;
      let minSeat = 0;
      rm.players.forEach((p, idx) => {
        if (p.totalPoints < minPts) { minPts = p.totalPoints; minSeat = idx; }
      });
      rm.dealerSeat = minSeat;
    }

    const deck = rmShuffle(rmCreateDeck());
    let ptr = 0;
    rm.players.forEach(p => {
      p.hand = [];
      p.melds = [];
      p.hasSeri = false;
      p.lastRoundScore = 0;
      p.lastMeldPts = 0;
      p.lastDeadwoodPts = 0;
      p.lastClosingBonus = 0;
    });
    for (let r = 0; r < 7; r++) {
      for (let s = 0; s < rm.players.length; s++) {
        const seat = (rm.dealerSeat + s) % rm.players.length;
        rm.players[seat].hand.push(deck[ptr++]);
      }
    }
    rm.players.forEach(p => {
      p.hand = rmSortCardsBySuit(p.hand);
    });

    rm.stock = deck.slice(ptr);
    rm.discard = [];
    rm.turnSeat = rm.dealerSeat;
    rm.turnStage = 'draw';
    rm.selectedUids.clear();
    rm.selectedDiscardDepth = -1;
    rm.cachedDiscardOpts = [];
    rm.dealT = 0;
    rm.revealT = 0;
    rm.flyAnims = [];
    rm.popTexts = [];
    rm.bannerText = '';
    rm.bannerSub = '';
    rm.phase = 'dealing';
    rm.statusNote = settings.lang === 'en' ? `Round ${rm.roundNum} Dealer: ${rm.players[rm.dealerSeat].name}` : `Bandar Ronde ${rm.roundNum}: ${rm.players[rm.dealerSeat].name}`;
    sound.playCardSlap(1.0);
    rmUpdateHud();
    rmUpdateDock();
  }

  function rmRefreshDiscardOptions() {
    const pl = rm.players[rm.turnSeat];
    if (!pl || !pl.isHuman || rm.discard.length === 0) {
      rm.cachedDiscardOpts = [];
      return;
    }
    const opts = [];
    const maxD = Math.min(2, rm.discard.length - 1);
    for (let d = 0; d <= maxD; d++) {
      const found = rmFindDiscardTakeOptions(pl.hand, rm.discard, d, pl.hasSeri);
      if (found.length > 0) opts.push(found[0]);
    }
    rm.cachedDiscardOpts = opts;
  }

  function rmBeginTurn() {
    const pl = rm.players[rm.turnSeat];
    if (!pl) return;
    rm.turnStage = 'draw';
    rm.selectedUids.clear();
    rm.selectedDiscardDepth = -1;
    rm.cachedDiscardOpts = [];

    if (pl.isHuman) {
      if (rmHumanCount() > 1) {
        rm.phase = 'curtain';
        rm.revealT = 0;
      } else {
        rm.phase = 'draw';
        if (rm.revealT < 1) rm.revealT = 0;
        rmRefreshDiscardOptions();
        rm.statusNote = rm.stock.length > 0
          ? (settings.lang === 'en' ? 'Draw a card from the Stock or Discard pile' : 'Ambil kartu dari Tumpukan atau Kartu Buangan')
          : (settings.lang === 'en' ? 'Stock empty! Take a valid Discard or end the round' : 'Tumpukan habis! Ambil Kartu Buangan yang sah atau akhiri ronde');
      }
    } else {
      rm.phase = 'bot-think';
      rm.botTimer = 0.62 + Math.random() * 0.30;
      rm.statusNote = settings.lang === 'en' ? `${pl.name} is thinking...` : `${pl.name} sedang berpikir...`;
    }
    rmUpdateHud();
    rmUpdateDock();
  }

  function rmSeatAnchor(seatIdx, w, h) {
    const viewer = rmActiveViewerSeat();
    const total = rm.players.length;
    const rel = (seatIdx - viewer + total) % total;
    const sb = gnSafeBounds('view-remi', { minTop: 84, minBot: 16, ignoreBot: ['.rm-dock'] });
    const trayH = 128;
    const trayY = Math.round(h - Math.max(12, sb.bot) - trayH);
    const topY = sb.top + 18;
    const midY = (topY + trayY) * 0.5;

    if (rel === 0) return { x: w * 0.5, y: trayY + 66, align: 'bottom' };
    if (total === 2) return { x: w * 0.5, y: topY, align: 'top' };
    if (total === 3) {
      if (rel === 1) return { x: 26, y: midY - 12, align: 'left' };
      return { x: w - 26, y: midY - 12, align: 'right' };
    }
    if (rel === 1) return { x: 26, y: midY - 12, align: 'left' };
    if (rel === 2) return { x: w * 0.5, y: topY, align: 'top' };
    return { x: w - 26, y: midY - 12, align: 'right' };
  }

  function rmSpawnFlyCard(card, faceUp, srcX, srcY, dstX, dstY, dur, onComplete) {
    rm.flyAnims.push({
      id: ++rm._flySeq,
      card,
      faceUp,
      srcX, srcY,
      dstX, dstY,
      t: 0,
      dur,
      onComplete
    });
  }

  /* =====================================================================
     5. TURN ACTIONS: DRAW STOCK, TAKE DISCARD, MELD, DISCARD / TUTUP REMI
     ===================================================================== */
  function rmExecuteDrawStock(seatIdx) {
    const pl = rm.players[seatIdx];
    if (!pl || rm.stock.length === 0) return false;
    const card = rm.stock.pop();
    const src = rm.stockRect ? { x: rm.stockRect.x + rm.stockRect.w * 0.5, y: rm.stockRect.y + rm.stockRect.h * 0.5 } : { x: rmView.w * 0.36, y: rmView.h * 0.42 };
    const dst = rmSeatAnchor(seatIdx, rmView.w, rmView.h);

    sound.playCardSlide('draw', 1);
    if (pl.isHuman) doVibrate(7);
    rm.selectedDiscardDepth = -1;
    rm.cachedDiscardOpts = [];
    rm.phase = 'anim';
    rmUpdateDock();

    rmSpawnFlyCard(card, pl.isHuman, src.x, src.y, dst.x, dst.y, 0.32, () => {
      pl.hand.push(card);
      rm.turnStage = 'meld';
      if (pl.isHuman) {
        rm.phase = 'meld-discard';
        rm.selectedUids.clear();
        rm.selectedUids.add(card.uid);
        rm.statusNote = settings.lang === 'en' ? 'Form Seri/Kembang melds, then discard 1 card' : 'Susun Seri/Kembang lalu buang 1 kartu';
      } else {
        rm.phase = 'bot-think';
        rm.botTimer = 0.46 + Math.random() * 0.24;
      }
      rmUpdateHud();
      rmUpdateDock();
    });
    return true;
  }

  function rmExecuteTakeDiscard(seatIdx, option) {
    const pl = rm.players[seatIdx];
    if (!pl || !option) return false;
    const targetIdx = rm.discard.length - 1 - option.depth;
    if (targetIdx < 0 || targetIdx >= rm.discard.length) return false;

    const usedCards = option.handIndices.map(i => pl.hand[i]).filter(Boolean);
    if (usedCards.length < 2) return false;
    const meldCheck = rmValidateMeld([option.targetCard, ...usedCards], pl.hasSeri);
    if (!meldCheck.valid) return false;
    const aboveCards = rm.discard.slice(targetIdx + 1);
    if ((pl.hand.length - usedCards.length) + aboveCards.length < 1) return false;

    const srcDr = rm.discardRects.find(r => r.depth === option.depth);
    const srcX = srcDr ? (srcDr.x + srcDr.w * 0.5) : (rmView.w * 0.62);
    const srcY = srcDr ? (srcDr.y + srcDr.h * 0.5) : (rmView.h * 0.42);
    const seatDst = rmSeatAnchor(seatIdx, rmView.w, rmView.h);
    const meldDstY = pl.isHuman ? (rmView.h - 190) : seatDst.y;

    // Remove chosen card & above cards from discard pile immediately
    rm.discard.splice(targetIdx);

    // Remove used hand cards
    const usedUids = new Set(usedCards.map(c => c.uid));
    pl.hand = pl.hand.filter(c => !usedUids.has(c.uid));

    rm.selectedUids.clear();
    rm.selectedDiscardDepth = -1;
    rm.cachedDiscardOpts = [];
    rm.phase = 'anim';
    rmUpdateDock();

    sound.playCardSlide('meld', usedCards.length + 1);
    sound.playCollect(2);
    doVibrate([10, 18, 14]);

    // Animate any above cards flying into player's hand
    aboveCards.forEach((ac, idx) => {
      rmSpawnFlyCard(ac, true, srcX + (idx + 1) * 14, srcY, seatDst.x, seatDst.y, 0.34, null);
    });

    // Animate taken discard card flying into meld area, then commit meld & above cards
    rmSpawnFlyCard(option.targetCard, true, srcX, srcY, seatDst.x, meldDstY, 0.36, () => {
      for (const ac of aboveCards) pl.hand.push(ac);
      pl.melds.push({ type: meldCheck.type, cards: meldCheck.cards, points: meldCheck.points });
      if (meldCheck.type === 'SERI') pl.hasSeri = true;
      rm.turnStage = 'meld';

      rm.popTexts.push({
        x: seatDst.x,
        y: meldDstY - 26,
        vy: -32,
        text: `${meldCheck.type}! +${meldCheck.points}`,
        color: '#fde047',
        life: 0,
        maxLife: 0.95,
        size: 22
      });

      const _enTake = settings.lang === 'en'; const extraTxt = aboveCards.length > 0 ? (_enTake ? ` (+${aboveCards.length} cards above added to hand)` : ` (+${aboveCards.length} kartu di atasnya masuk tangan)`) : '';
      rm.statusNote = _enTake ? `${pl.name} took ${rmCardLabel(option.targetCard)} · ${meldCheck.type}!${extraTxt}` : `${pl.name} ambil ${rmCardLabel(option.targetCard)} · ${meldCheck.type}!${extraTxt}`;

      if (pl.isHuman) {
        rm.phase = 'meld-discard';
      } else {
        rm.phase = 'bot-think';
        rm.botTimer = 0.50;
      }
      rmUpdateHud();
      rmUpdateDock();
    });
    return true;
  }

  function rmExecuteMeldSelected(seatIdx) {
    const pl = rm.players[seatIdx];
    if (!pl || rm.phase !== 'meld-discard') return false;
    const sel = rmGetSelectedCards(pl);
    if (sel.length < 3) {
      showToast('Pilih minimal 3 kartu untuk diturunkan!', 1600);
      return false;
    }
    const res = rmValidateMeld(sel, pl.hasSeri);
    if (!res.valid) {
      sound.playStoneThud(200);
      showToast(res.reason, 2000);
      return false;
    }
    if (pl.hand.length - sel.length < 1) {
      sound.playStoneThud(200);
      showToast('Harus tersisa minimal 1 kartu di tangan untuk dibuang (Tutup Remi)!', 2100);
      return false;
    }

    const selSet = new Set(sel.map(c => c.uid));
    pl.hand = pl.hand.filter(c => !selSet.has(c.uid));
    pl.melds.push({ type: res.type, cards: res.cards, points: res.points });
    if (res.type === 'SERI') pl.hasSeri = true;
    rm.selectedUids.clear();

    sound.playCardSlide('meld', sel.length);
    sound.playCollect(2);
    doVibrate([10, 18, 14]);
    const anc = rmSeatAnchor(seatIdx, rmView.w, rmView.h);
    rm.popTexts.push({
      x: anc.x,
      y: anc.y - 44,
      vy: -34,
      text: `${res.type}! +${res.points}`,
      color: '#86efac',
      life: 0,
      maxLife: 0.92,
      size: 22
    });
    rm.statusNote = settings.lang === 'en' ? `${res.type} melded (+${res.points} pts)! ${pl.hand.length} cards left` : `${res.type} turun (+${res.points} poin)! Sisa ${pl.hand.length} kartu`;
    rmUpdateHud();
    rmUpdateDock();
    return true;
  }

  function rmExecuteDiscard(seatIdx, cardUid) {
    const pl = rm.players[seatIdx];
    if (!pl) return false;
    const idx = pl.hand.findIndex(c => c.uid === cardUid);
    if (idx < 0) return false;

    const card = pl.hand.splice(idx, 1)[0];
    const isClosing = (pl.hand.length === 0);
    if (isClosing && (!pl.hasSeri || pl.melds.length === 0)) {
      pl.hand.splice(idx, 0, card);
      showToast('Tidak bisa menutup ronde tanpa menurunkan kombinasi Seri!', 2000);
      return false;
    }

    const src = (pl.isHuman && rm.handRects[idx])
      ? { x: rm.handRects[idx].x + rm.handRects[idx].w * 0.5, y: rm.handRects[idx].y + rm.handRects[idx].h * 0.5 }
      : rmSeatAnchor(seatIdx, rmView.w, rmView.h);
    const dstX = rmView.w * 0.60;
    const dstY = rmView.h * 0.42;

    rm.selectedUids.clear();
    rm.phase = 'anim';
    rmUpdateDock();
    sound.playCardSlide('discard', 1);
    if (isClosing) setTimeout(() => sound.playCardSlap(1.25), 75);
    doVibrate(isClosing ? [18, 24, 28] : 9);

    rmSpawnFlyCard(card, true, src.x, src.y, dstX, dstY, 0.34, () => {
      rm.discard.push(card);
      if (isClosing) {
        rmResolveRound(seatIdx, card);
        return;
      }
      rm.statusNote = settings.lang === 'en' ? `${pl.name} discarded ${rmCardLabel(card)}` : `${pl.name} buang ${rmCardLabel(card)}`;
      rm.turnSeat = (seatIdx + 1) % rm.players.length;
      rmBeginTurn();
    });
    return true;
  }

  /* =====================================================================
     6. ROUND RESOLUTION & MATCH SCORING
     ===================================================================== */
  function rmResolveRound(closingSeat, closingCard) {
    const scores = rmComputeRoundScores(rm.players, closingSeat, closingCard);
    scores.forEach(sc => {
      const p = rm.players[sc.seat];
      p.lastMeldPts = sc.meldPts;
      p.lastDeadwoodPts = sc.deadwoodPts;
      p.lastClosingBonus = sc.closingBonus;
      p.lastRoundScore = sc.roundScore;
      p.totalPoints += sc.roundScore;
    });

    let bestRound = -Infinity;
    scores.forEach(s => { if (s.roundScore > bestRound) bestRound = s.roundScore; });
    scores.forEach(s => { if (s.roundScore === bestRound) rm.players[s.seat].roundsWon += 1; });

    const p0 = rm.players[0];
    meta.rmStats.played += 1;
    if (p0.lastRoundScore > meta.rmStats.highestVal) meta.rmStats.highestVal = p0.lastRoundScore;
    if (closingSeat === 0) rm.tutupCount += 1;

    rm.bannerAnimT = 0;
    if (closingSeat >= 0) {
      const closer = rm.players[closingSeat];
      const bonus = 10 * rmCardPointValue(closingCard.rank);
      rm.bannerText = `TUTUP REMI! ${closer.name.toUpperCase()}!`;
      rm.bannerSub = settings.lang === 'en' ? `Closing card ${rmCardLabel(closingCard)} (+${bonus} bonus) • Round score: ${closer.lastRoundScore >= 0 ? '+' : ''}${closer.lastRoundScore}` : `Kartu penutup ${rmCardLabel(closingCard)} (+${bonus} bonus) • Skor ronde: ${closer.lastRoundScore >= 0 ? '+' : ''}${closer.lastRoundScore}`;
      rm.bannerCol = (closingSeat === 0 || rm.mode === 'free-pvp') ? '#fde047' : '#fca5a5';
      if (closingSeat === 0 || rm.mode === 'free-pvp') {
        sound.playCollect(3);
        rmSpawnConfetti(rmView.w * 0.5, rmView.h * 0.42, 34);
        if (typeof gnClimax === 'function') {
          gnClimax({ x: rmView.w * 0.5, y: rmView.h * 0.36, text: 'TUTUP REMI!!', color: '#fde047', ringR: 96, sparks: 20, size: 28 });
          if (window.MangaFX) window.MangaFX.banner('remi', 'TUTUP REMI!!', 'BONUS 10X!', { icon: 'card', color: '#ff2e3b', dur: 0.92 });
        }
      } else {
        sound.playStoneThud(210);
      }
    } else {
      rm.bannerText = settings.lang === 'en' ? 'STOCK EMPTY!' : 'TUMPUKAN HABIS!';
      rm.bannerSub = settings.lang === 'en' ? 'Round ended without a closing bonus' : 'Ronde selesai tanpa bonus penutup';
      rm.bannerCol = '#93c5fd';
      sound.playWoodClack();
    }

    rmUpdateHud();

    let matchOver = false;
    let p0WonMatch = false;
    let endSub = rm.bannerSub;

    const sortedByTotal = rm.players.slice().sort((a, b) => b.totalPoints - a.totalPoints);
    const topPlayer = sortedByTotal[0];

    if (rm.mode === 'level' && rm.spec) {
      const sp = rm.spec;
      if (sp.goalType === 'tutup') {
        if (rm.tutupCount >= 1) {
          matchOver = true; p0WonMatch = true;
          endSub = settings.lang === 'en' ? 'Awesome! You closed the round with Tutup Remi!' : 'Hebat! Kamu sukses menutup ronde dengan Tutup Remi!';
        } else if (rm.roundNum >= sp.maxRounds) {
          matchOver = true; p0WonMatch = false;
          endSub = settings.lang === 'en' ? 'Ran out of rounds before closing with Tutup Remi.' : 'Kesempatan ronde habis sebelum sempet Tutup Remi.';
        }
      } else if (sp.goalType === 'pts') {
        const reached = rm.players.find(p => p.totalPoints >= sp.targetPts);
        if (reached || rm.roundNum >= sp.maxRounds) {
          matchOver = true;
          p0WonMatch = (topPlayer === p0 && p0.totalPoints > 0);
          endSub = p0WonMatch
            ? (settings.lang === 'en' ? `Nice! You lead with ${p0.totalPoints} points!` : `Mantap! Kamu memimpin dengan ${p0.totalPoints} poin!`)
            : (settings.lang === 'en' ? `${topPlayer.name} leads with ${topPlayer.totalPoints} points.` : `${topPlayer.name} unggul dengan ${topPlayer.totalPoints} poin.`);
        }
      } else {
        if (rm.roundNum >= sp.maxRounds) {
          matchOver = true;
          p0WonMatch = (topPlayer === p0 && p0.totalPoints >= (sortedByTotal[1]?.totalPoints ?? -999));
          endSub = p0WonMatch
            ? (settings.lang === 'en' ? `Congrats! You lead with ${p0.totalPoints} total points!` : `Selamat! Kamu unggul dengan ${p0.totalPoints} total poin!`)
            : (settings.lang === 'en' ? `${topPlayer.name} leads (${topPlayer.totalPoints} points). Try again!` : `${topPlayer.name} unggul (${topPlayer.totalPoints} poin). Coba lagi ya!`);
        }
      }
    } else if (rm.mode === 'daily') {
      const reached = rm.players.find(p => p.totalPoints >= 120);
      if (reached || rm.roundNum >= 5) {
        matchOver = true;
        p0WonMatch = (topPlayer === p0);
        endSub = p0WonMatch ? (settings.lang === 'en' ? 'Remi Daily Challenge complete!' : 'Tantangan Harian Remi selesai!') : (settings.lang === 'en' ? `${topPlayer.name} leads today. Try again!` : `${topPlayer.name} unggul hari ini. Coba lagi!`);
      }
    } else if (rm.mode === 'endless') {
      const sortedByRound = rm.players.slice().sort((a, b) => b.lastRoundScore - a.lastRoundScore);
      const roundWinner = sortedByRound[0];
      if (roundWinner === p0 && p0.lastRoundScore > 0) {
        rm.endlessStreak += 1;
        if (rm.endlessStreak > meta.rmEndless.bestStreak) meta.rmEndless.bestStreak = rm.endlessStreak;
        if (rm.endlessStreak % 2 === 0) {
          meta.bonusStars += 1;
          showToast(`Remi Streak ${rm.endlessStreak}! Bonus +1 `, 2100);
        }
      } else {
        matchOver = true;
        p0WonMatch = rm.endlessStreak > 0;
        endSub = settings.lang === 'en' ? `Streak ended at ${rm.endlessStreak} round wins!` : `Streak berakhir di ${rm.endlessStreak} ronde kemenangan!`;
      }
    } else {
      if (rm.format === 'single') {
        matchOver = true;
        p0WonMatch = rm.mode === 'free-pvp' ? true : (topPlayer === p0);
      } else if (rm.format === 'rounds3') {
        if (rm.roundNum >= 3) {
          matchOver = true;
          p0WonMatch = rm.mode === 'free-pvp' ? true : (topPlayer === p0);
          endSub = settings.lang === 'en' ? `${topPlayer.name} wins after 3 rounds (${topPlayer.totalPoints} points)!` : `${topPlayer.name} juara setelah 3 ronde (${topPlayer.totalPoints} poin)!`;
        }
      } else if (rm.format === 'pts150' || rm.format === 'pts250') {
        const tgt = rm.format === 'pts150' ? 150 : 250;
        if (topPlayer.totalPoints >= tgt) {
          matchOver = true;
          p0WonMatch = rm.mode === 'free-pvp' ? true : (topPlayer === p0);
          endSub = settings.lang === 'en' ? `${topPlayer.name} reached ${topPlayer.totalPoints} points and won the table!` : `${topPlayer.name} tembus ${topPlayer.totalPoints} poin dan menjuarai meja!`;
        }
      }
    }

    saveMeta();
    rm.phase = 'round-over';

    if (matchOver) {
      rm.pendingMatchEnd = { won: p0WonMatch, subMsg: endSub };
      rm.matchEndTimer = 1.65;
    } else {
      rm.pendingMatchEnd = null;
      rm.matchEndTimer = 0;
    }
    rmUpdateDock();
  }

  function rmFinishMatch(won, subMsg) {
    rm.phase = 'ended';
    rmUpdateDock();
    window.gnReportWin?.('remi',!!(won)); sound.playEnd(won);

    const p0 = rm.players[0];
    if (won) {
      meta.rmStats.wins += 1;
      meta.rmStats.curStreak += 1;
      if (meta.rmStats.curStreak > meta.rmStats.bestStreak) meta.rmStats.bestStreak = meta.rmStats.curStreak;
    } else {
      meta.rmStats.curStreak = 0;
    }

    let stars = 0;
    if (rm.mode === 'level' && won) {
      stars = (rm.tutupCount > 0 || p0.totalPoints >= 80) ? 3 : (p0.totalPoints >= 30 ? 2 : 1);
      const prev = Number(meta.rmLevels.stars[rm.level]) || 0;
      if (stars > prev) meta.rmLevels.stars[rm.level] = stars;
      if (rm.level >= meta.rmLevels.highestUnlocked && rm.level < RM_TOTAL_LEVELS) {
        meta.rmLevels.highestUnlocked = rm.level + 1;
      }
    } else if (rm.mode === 'daily' && won) {
      stars = 3;
      claimDailyBonus('remi');
    } else if (rm.mode === 'endless') {
      stars = rm.endlessStreak >= 4 ? 3 : (rm.endlessStreak >= 2 ? 2 : (rm.endlessStreak >= 1 ? 1 : 0));
    } else {
      stars = won ? (rm.tutupCount > 0 ? 3 : 2) : 0;
    }
    saveMeta();

    const badge = document.getElementById('rm-end-badge');
    const title = document.getElementById('rm-end-title');
    const stEl = document.getElementById('rm-end-stars');
    const sub = document.getElementById('rm-end-sub');
    const bd = document.getElementById('rm-end-breakdown');
    const s1L = document.getElementById('rm-end-lbl-s1'), s1V = document.getElementById('rm-end-val-s1');
    const s2L = document.getElementById('rm-end-lbl-s2'), s2V = document.getElementById('rm-end-val-s2');
    const btnNext = document.getElementById('btn-rm-end-next');

    const sorted = rm.players.slice().sort((a, b) => b.totalPoints - a.totalPoints);
    const champ = sorted[0];

    const _enFin = typeof settings !== 'undefined' && settings.lang === 'en';
    if (badge) {
      badge.textContent = rm.mode === 'level' ? `Remi • Level ${rm.level}`
        : (rm.mode === 'daily' ? (_enFin ? 'Daily Challenge' : 'Tantangan Harian')
        : (rm.mode === 'endless' ? `Endless • Streak ${rm.endlessStreak}`
        : (rm.mode === 'free-pvp' ? (_enFin ? `Remi • ${rm.players.length} Players` : `Remi • ${rm.players.length} Pemain`) : (_enFin ? 'Remi • Free Play' : 'Remi • Main Bebas'))));
    }
    if (title) {
      if (rm.mode === 'free-pvp') title.textContent = `${champ.name.toUpperCase()} ${_enFin ? 'WINS!' : 'JUARA!'}`;
      else if (rm.mode === 'endless') title.textContent = rm.endlessStreak > 0 ? `STREAK ${rm.endlessStreak}!` : (_enFin ? 'GAME OVER!' : 'KALAH!');
      else title.textContent = won ? (_enFin ? 'YOU WIN!' : 'MENANG!') : (_enFin ? 'YOU LOSE!' : 'KALAH!');
    }
    if (stEl) stEl.innerHTML = `${'<span class="on"></span>'.repeat(stars)}${''.repeat(3 - stars)}`;
    if (sub) sub.textContent = subMsg;

    if (bd) {
      bd.innerHTML = sorted.map((p, idx) => {
        const isTop = idx === 0;
        const rSign = p.lastRoundScore >= 0 ? `+${p.lastRoundScore}` : String(p.lastRoundScore);
        const bStr = p.lastClosingBonus > 0 ? (_enFin ? ` (+${p.lastClosingBonus} close)` : ` (+${p.lastClosingBonus} tutup)`) : '';
        return `<div class="cg-bd-row${isTop ? ' win' : ''}"><span>${p.name}${isTop ? ' ' : ''}</span><span>${_enFin ? 'Round' : 'Ronde'}: ${rSign}${bStr} • <strong>${p.totalPoints} pts</strong></span></div>`;
      }).join('');
    }

    if (s1L) s1L.textContent = rm.mode === 'endless' ? (_enFin ? 'Current Streak' : 'Streak Ini') : (_enFin ? 'Round Score' : 'Skor Ronde');
    if (s1V) s1V.textContent = rm.mode === 'endless' ? String(rm.endlessStreak) : `${p0.lastRoundScore >= 0 ? '+' : ''}${p0.lastRoundScore}`;
    if (s2L) s2L.textContent = _enFin ? 'Total Pts' : 'Total Poin';
    if (s2V) s2V.textContent = String(p0.totalPoints);

    const sw = document.getElementById('rm-st-wins');
    const sh = document.getElementById('rm-st-high');
    const ss = document.getElementById('rm-st-streak');
    if (sw) sw.textContent = String(meta.rmStats.wins);
    if (sh) sh.textContent = String(meta.rmStats.highestVal);
    if (ss) ss.textContent = String(meta.rmStats.bestStreak);

    if (btnNext) btnNext.style.display = (rm.mode === 'level' && won && rm.level < RM_TOTAL_LEVELS) ? 'block' : 'none';
    document.getElementById('overlay-rm-end').classList.remove('hidden');
  }

  /* =====================================================================
     7. FRAME UPDATE LOOP (ANIMATIONS & AI EXECUTION)
     ===================================================================== */
  function rmSpawnConfetti(x, y, n) {
    const cols = ['#fde047', '#ef4444', '#22c55e', '#38bdf8', '#f97316', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      rm.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 60,
        sz: 4 + Math.random() * 5, col: cols[i % cols.length], life: 0, maxLife: 0.7 + Math.random() * 0.5
      });
    }
  }

  function rmUpdate(dt) {
    rm.time += dt;
    if (rm.phase === 'paused') return;

    for (let i = rm.particles.length - 1; i >= 0; i--) {
      const pt = rm.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) { rm.particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt;
    }

    for (let i = rm.popTexts.length - 1; i >= 0; i--) {
      const ft = rm.popTexts[i];
      ft.life += dt;
      if (ft.life >= ft.maxLife) rm.popTexts.splice(i, 1);
      else ft.y += ft.vy * dt;
    }

    if (rm.bannerText) rm.bannerAnimT = Math.min(1, (rm.bannerAnimT || 0) + dt * 4.2);

    if ((rm.phase === 'draw' || rm.phase === 'meld-discard') && (rm.revealT || 0) < 1) {
      rm.revealT = Math.min(1, (rm.revealT || 0) + dt * 2.8);
    }

    if (rm.flyAnims.length > 0) {
      for (let i = rm.flyAnims.length - 1; i >= 0; i--) {
        const fa = rm.flyAnims[i];
        fa.t += dt;
        if (fa.t >= fa.dur) {
          const cb = fa.onComplete;
          rm.flyAnims.splice(i, 1);
          if (typeof cb === 'function') cb();
        }
      }
      return;
    }

    if (rm.phase === 'dealing') {
      rm.dealT = Math.min(1, rm.dealT + dt * 1.9);
      if (rm.dealT >= 1) {
        rm.revealT = 1;
        rmBeginTurn();
      }
    } else if (rm.phase === 'bot-think') {
      rm.botTimer -= dt;
      if (rm.botTimer <= 0) {
        const bot = rm.players[rm.turnSeat];
        if (!bot || bot.isHuman) return;
        if (rm.turnStage === 'draw') {
          const drawPlan = rmAiChooseDraw(bot, rm.stock.length, rm.discard, rm.aiDiff);
          if (drawPlan.action === 'take-discard' && drawPlan.option) {
            rmExecuteTakeDiscard(rm.turnSeat, drawPlan.option);
          } else if (drawPlan.action === 'draw-stock') {
            rmExecuteDrawStock(rm.turnSeat);
          } else {
            rmResolveRound(-1, null);
          }
        } else {
          const turnPlan = rmAiPlanTurn(bot, rm.players, rm.discard, rm.aiDiff);
          for (const uidList of turnPlan.meldUidLists) {
            const meldCards = uidList.map(u => bot.hand.find(c => c.uid === u)).filter(Boolean);
            if (meldCards.length >= 3 && (bot.hand.length - meldCards.length) >= 1) {
              const res = rmValidateMeld(meldCards, bot.hasSeri);
              if (res.valid) {
                const used = new Set(uidList);
                bot.hand = bot.hand.filter(c => !used.has(c.uid));
                bot.melds.push({ type: res.type, cards: res.cards, points: res.points });
                if (res.type === 'SERI') bot.hasSeri = true;
                sound.playCollect(1);
                const anc = rmSeatAnchor(rm.turnSeat, rmView.w, rmView.h);
                rm.popTexts.push({ x: anc.x, y: anc.y, vy: -28, text: `${res.type}!`, color: '#86efac', life: 0, maxLife: 0.85, size: 20 });
              }
            }
          }
          const discUid = turnPlan.discardUid || (bot.hand[0] && bot.hand[0].uid);
          if (discUid) rmExecuteDiscard(rm.turnSeat, discUid);
        }
      }
    } else if (rm.phase === 'round-over' && rm.pendingMatchEnd) {
      rm.matchEndTimer -= dt;
      if (rm.matchEndTimer <= 0) {
        const pm = rm.pendingMatchEnd;
        rm.pendingMatchEnd = null;
        rmFinishMatch(pm.won, pm.subMsg);
      }
    }
  }

  /* =====================================================================
     8. CANVAS RENDERING (CARDS, PILES, OPPONENTS, MELDS, HAND TRAY)
     ===================================================================== */
  function rmDrawPlayingCard(c, cx, cy, cw, ch, card, flipProg, skin, opts = {}) {
    const p = Math.max(0, Math.min(1, flipProg));
    const showFace = p >= 0.5;
    const sx = Math.max(0.05, Math.abs(Math.cos(p * Math.PI)));
    const liftScale = 1 + Math.sin(p * Math.PI) * 0.08;
    const r = Math.max(5, cw * 0.11);

    c.save();
    c.translate(cx, cy);
    c.scale(sx * liftScale, liftScale);

    c.fillStyle = 'rgba(0, 0, 0, 0.34)';
    c.beginPath(); c.roundRect(-cw * 0.5 + 2.5, -ch * 0.5 + 4, cw, ch, r); c.fill();

    if (opts.glowColor) {
      c.shadowColor = opts.glowColor;
      c.shadowBlur = 13;
    }

    c.fillStyle = showFace ? (opts.dimmed ? '#e5dec9' : skin.faceTint) : '#faf6ec';
    c.beginPath(); c.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, r); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = opts.borderColor || '#332920';
    c.lineWidth = opts.borderWidth || 1.4;
    c.stroke();

    if (!showFace) {
      const pad = Math.max(3.5, cw * 0.09);
      c.fillStyle = skin.backMain;
      c.beginPath(); c.roundRect(-cw * 0.5 + pad, -ch * 0.5 + pad, cw - pad * 2, ch - pad * 2, Math.max(3, r - 3)); c.fill();
      c.strokeStyle = skin.backTrim;
      c.lineWidth = 1.2;
      c.stroke();

      c.save();
      c.beginPath(); c.roundRect(-cw * 0.5 + pad + 2, -ch * 0.5 + pad + 2, cw - pad * 2 - 4, ch - pad * 2 - 4, Math.max(2, r - 4)); c.clip();
      c.strokeStyle = skin.backTrim;
      c.globalAlpha = 0.38;
      c.lineWidth = 1;
      const step = Math.max(8, cw * 0.18);
      for (let y = -ch; y < ch; y += step) {
        for (let x = -cw; x < cw; x += step) {
          c.beginPath();
          c.moveTo(x, y - step * 0.35);
          c.lineTo(x + step * 0.35, y);
          c.lineTo(x, y + step * 0.35);
          c.lineTo(x - step * 0.35, y);
          c.closePath();
          c.stroke();
        }
      }
      c.globalAlpha = 0.85;
      c.fillStyle = skin.backTrim;
      c.beginPath(); c.arc(0, 0, cw * 0.14, 0, Math.PI * 2); c.fill();
      c.restore();
    } else if (card) {
      const isRed = card.suit === 'H' || card.suit === 'D';
      const ink = isRed ? '#c81e2c' : '#181c28';
      const sym = rmSuitSym(card.suit);

      const idxFont = Math.max(10, Math.round(cw * 0.24));
      const symFont = Math.max(9, Math.round(cw * 0.21));
      c.fillStyle = ink;
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.font = `900 ${idxFont}px GNWMarks,"Zen Maru Gothic", system-ui, sans-serif`;
      c.fillText(card.rank, -cw * 0.31, -ch * 0.45);
      c.font = `700 ${symFont}px GNWMarks,serif`;
      c.fillText(sym, -cw * 0.31, -ch * 0.45 + idxFont * 0.96);

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `700 ${Math.round(cw * 0.44)}px GNWMarks,serif`;
      c.fillText(sym, cw * 0.05, ch * 0.12);
    }
    c.restore();
  }

  function rmDrawBackMini(c, cx, cy, w, h, sk) {
    if (window.GN_NB && window.GN_NB.img('tbl_props2')) {
      const cIdx = (sk && /biru|blue|royal/i.test(sk.id || '')) ? 6 : 0;
      window.GN_NB.drawCell(c, 'tbl_props2', 4, 2, cIdx, cx - w * 0.54, cy - h * 0.54, w * 1.08, h * 1.08);
      return;
    }
    c.fillStyle = sk.backMain;
    c.beginPath(); c.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, 2.5); c.fill();
    c.strokeStyle = sk.backTrim;
    c.lineWidth = 0.9; c.stroke();
  }

  function rmRender() {
    if (!rmCtx) return;
    const c = rmCtx, w = rmView.w, h = rmView.h, sk = rmGetSkin();
    c.setTransform(rmView.dpr, 0, 0, rmView.dpr, 0, 0);

    const rmBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('remi') : 'tikar';
    if (typeof gnDrawIndonesianBg === 'function') {
      gnDrawIndonesianBg(c, w, h, rmBgId, rm.time);
    } else {
      c.fillStyle = sk.rim;
      c.fillRect(0, 0, w, h);
    }

    const pad = Math.min(12, w * 0.025);
    const g = c.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.44, Math.max(w, h) * 0.65);
    g.addColorStop(0, sk.tableA);
    g.addColorStop(1, sk.tableB);
    c.fillStyle = g;
    c.beginPath(); c.roundRect(pad, pad, w - pad * 2, h - pad * 2, 18); c.fill();
    c.strokeStyle = 'rgba(253, 230, 138, 0.24)';
    c.lineWidth = 1.8;
    c.beginPath(); c.roundRect(pad + 4, pad + 4, w - (pad + 4) * 2, h - (pad + 4) * 2, 15); c.stroke();

    const rmSb = gnSafeBounds('view-remi', { minTop: 94, minBot: 14, ignoreBot: ['.rm-dock'] });
    const oppTopY = rmSb.top + 16;
    const trayH = 128;
    const trayY = Math.round(h - Math.max(12, rmSb.bot) - trayH);
    const rmDockEl = document.getElementById('rm-dock');
    if (rmDockEl) rmDockEl.style.bottom = `${Math.round(h - trayY + 8)}px`;

    const meldStripY = trayY - 56;
    const tableTop = oppTopY + 54;
    const tableBot = meldStripY - 12;
    const tableCx = w * 0.5;
    const tableCy = (tableTop + tableBot) * 0.5;
    const tableH = Math.max(120, tableBot - tableTop);

    c.strokeStyle = 'rgba(253, 230, 138, 0.14)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(tableCx, tableCy, Math.min(w * 0.34, 175), Math.min(tableH * 0.44, 78), 0, 0, Math.PI * 2);
    c.stroke();

    const activeHumanSeat = rmActiveViewerSeat();
    const totalP = rm.players.length;
    const oppSpecs = [];
    if (totalP === 2) {
      oppSpecs.push({ seat: (activeHumanSeat + 1) % 2, x: w * 0.5, y: oppTopY, align: 'top' });
    } else if (totalP === 3) {
      oppSpecs.push({ seat: (activeHumanSeat + 1) % 3, x: pad + 20, y: tableCy, align: 'left' });
      oppSpecs.push({ seat: (activeHumanSeat + 2) % 3, x: w - pad - 20, y: tableCy, align: 'right' });
    } else {
      oppSpecs.push({ seat: (activeHumanSeat + 2) % 4, x: w * 0.5, y: oppTopY, align: 'top' });
      oppSpecs.push({ seat: (activeHumanSeat + 1) % 4, x: pad + 20, y: tableCy, align: 'left' });
      oppSpecs.push({ seat: (activeHumanSeat + 3) % 4, x: w - pad - 20, y: tableCy, align: 'right' });
    }

    oppSpecs.forEach(o => {
      const pl = rm.players[o.seat];
      if (!pl) return;
      const isTurn = (rm.turnSeat === o.seat && rm.phase !== 'round-over' && rm.phase !== 'ended');
      const isDealer = (rm.dealerSeat === o.seat);
      const ptsStr = pl.totalPoints !== 0 ? ` • ${pl.totalPoints}p` : '';
      const _enRmOpp = typeof settings !== 'undefined' && settings.lang === 'en'; const txt = `${isDealer ? ' ' : ''}${pl.name} • ${pl.hand.length} ${_enRmOpp ? 'cards' : 'kartu'}${ptsStr}`;

      c.save();
      if (o.align === 'left') {
        c.translate(o.x, o.y);
        c.rotate(Math.PI * 0.5);
      } else if (o.align === 'right') {
        c.translate(o.x, o.y);
        c.rotate(-Math.PI * 0.5);
      } else {
        c.translate(o.x, o.y);
      }

      c.font = '800 11px GNWMarks,"Zen Maru Gothic", sans-serif';
      const maxPillW = o.align === 'top' ? (w - 40) : Math.max(122, tableH - 10);
      const bw = Math.min(maxPillW, Math.max(116, c.measureText(txt).width + 20));
      c.fillStyle = isTurn ? '#f59e0b' : 'rgba(18, 12, 8, 0.86)';
      c.beginPath(); c.roundRect(-bw * 0.5, -12, bw, 24, 11); c.fill();
      c.strokeStyle = isTurn ? '#fef08a' : 'rgba(255, 238, 200, 0.28)';
      c.lineWidth = 1.5; c.stroke();
      c.fillStyle = isTurn ? '#1c0f04' : '#faf3e0';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(txt, 0, 0.5, bw - 14);

      const innerDir = (o.align === 'top') ? 1 : -1;
      const nShow = Math.min(7, pl.hand.length);
      for (let i = 0; i < nShow; i++) {
        rmDrawBackMini(c, (i - (nShow - 1) * 0.5) * 12, innerDir * 19, 8.5, 13, sk);
      }

      if (pl.melds && pl.melds.length > 0) {
        const meldY = innerDir * 37;
        const chipLabels = pl.melds.map(m => `${m.type === 'SERI' ? 'S' : 'K'}: ${m.cards.map(x => rmCardLabel(x)).join(' ')}`);
        const mTxt = chipLabels.join('  |  ');
        c.font = '800 9.5px GNWMarks,"Zen Maru Gothic", sans-serif';
        const mw = Math.min(maxPillW + 24, c.measureText(mTxt).width + 14);
        c.fillStyle = 'rgba(15, 23, 42, 0.84)';
        c.beginPath(); c.roundRect(-mw * 0.5, meldY - 9, mw, 18, 8); c.fill();
        c.strokeStyle = 'rgba(74, 222, 128, 0.55)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#bbf7d0';
        c.fillText(mTxt, 0, meldY + 0.5, mw - 10);
      }
      c.restore();
    });

    const pileCw = Math.max(46, Math.min(62, Math.min(w * 0.135, tableH * 0.54)));
    const pileCh = pileCw * 1.42;
    const stockX = tableCx - pileCw * 1.25;
    const pileY = tableCy - 4;
    const isHumanDraw = (rm.phase === 'draw' && rm.players[rm.turnSeat]?.isHuman);

    rm.stockRect = { x: stockX - pileCw * 0.5 - 6, y: pileY - pileCh * 0.5 - 6, w: pileCw + 12, h: pileCh + 12 };

    if (rm.stock.length > 0) {
      const stackN = Math.min(4, Math.ceil(rm.stock.length / 8));
      for (let i = 0; i < stackN; i++) {
        rmDrawPlayingCard(c, stockX - i * 1.6, pileY - i * 1.8, pileCw, pileCh, null, 0, sk, {
          glowColor: (isHumanDraw && i === stackN - 1) ? '#fde047' : null,
          borderColor: (isHumanDraw && i === stackN - 1) ? '#facc15' : '#332920',
          borderWidth: (isHumanDraw && i === stackN - 1) ? 2.4 : 1.4
        });
      }
    } else {
      c.strokeStyle = 'rgba(255, 248, 220, 0.30)';
      c.setLineDash([5, 4]);
      c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(stockX - pileCw * 0.5, pileY - pileCh * 0.5, pileCw, pileCh, 7); c.stroke();
      c.setLineDash([]);
    }

    const _enRmTbl = typeof settings !== 'undefined' && settings.lang === 'en'; const stkTxt = _enRmTbl ? `Stock (${rm.stock.length})` : `Tumpukan (${rm.stock.length})`;
    c.font = '800 10.5px GNWMarks,"Zen Maru Gothic", sans-serif';
    const swPill = Math.max(82, c.measureText(stkTxt).width + 14);
    c.fillStyle = isHumanDraw && rm.stock.length > 0 ? '#f59e0b' : 'rgba(18, 12, 8, 0.82)';
    c.beginPath(); c.roundRect(stockX - swPill * 0.5, pileY + pileCh * 0.5 + 8, swPill, 20, 9); c.fill();
    c.fillStyle = isHumanDraw && rm.stock.length > 0 ? '#1c0f04' : '#faf3e0';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(stkTxt, stockX, pileY + pileCh * 0.5 + 18.5);

    const discBaseX = tableCx + pileCw * 0.72;
    const fanStep = Math.max(22, pileCw * 0.52);
    rm.discardRects = [];

    if (rm.discard.length === 0) {
      c.strokeStyle = 'rgba(253, 224, 71, 0.32)';
      c.setLineDash([5, 4]);
      c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(discBaseX - pileCw * 0.5, pileY - pileCh * 0.5, pileCw, pileCh, 7); c.stroke();
      c.setLineDash([]);
      c.fillStyle = 'rgba(255, 248, 220, 0.55)';
      c.font = '700 10px GNWMarks,"Zen Maru Gothic", sans-serif';
      c.fillText(_enRmTbl ? 'Empty' : 'Kosong', discBaseX, pileY);
    } else {
      const topCount = Math.min(3, rm.discard.length);
      const startIdx = rm.discard.length - topCount;
      const takeableDepths = new Set(rm.cachedDiscardOpts.map(o => o.depth));

      for (let k = 0; k < topCount; k++) {
        const dIdx = startIdx + k;
        const depth = rm.discard.length - 1 - dIdx;
        const card = rm.discard[dIdx];
        const cx = discBaseX + k * fanStep;
        const isChosen = isHumanDraw && rm.selectedDiscardDepth === depth;
        const isAboveChosen = isHumanDraw && rm.selectedDiscardDepth > depth;
        const canTake = isHumanDraw && takeableDepths.has(depth);
        const cy = isChosen ? pileY - 9 : (isAboveChosen ? pileY - 4 : pileY);

        rmDrawPlayingCard(c, cx, cy, pileCw, pileCh, card, 1, sk, {
          glowColor: isChosen ? '#fde047' : (isAboveChosen ? '#38bdf8' : (canTake ? '#4ade80' : null)),
          borderColor: isChosen ? '#facc15' : (isAboveChosen ? '#38bdf8' : (canTake ? '#22c55e' : '#332920')),
          borderWidth: (isChosen || isAboveChosen || canTake) ? 2.4 : 1.4
        });

        if (isChosen || isAboveChosen || canTake) {
          const tagTxt = _enRmTbl ? (isChosen ? 'TAKE' : (isAboveChosen ? '+HAND' : 'VALID')) : (isChosen ? 'AMBIL' : (isAboveChosen ? '+TANGAN' : 'BISA'));
          c.font = '900 8.5px GNWMarks,"Zen Maru Gothic", sans-serif';
          const tw = c.measureText(tagTxt).width + 8;
          c.fillStyle = isChosen ? '#facc15' : (isAboveChosen ? '#38bdf8' : '#22c55e');
          c.beginPath(); c.roundRect(cx - tw * 0.5, cy - pileCh * 0.5 - 8, tw, 14, 6); c.fill();
          c.fillStyle = '#0f172a';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(tagTxt, cx, cy - pileCh * 0.5 - 0.5);
        }

        const hitW = (k === topCount - 1) ? pileCw : fanStep;
        rm.discardRects.push({
          depth,
          x: cx - pileCw * 0.5,
          y: cy - pileCh * 0.5 - 8,
          w: hitW,
          h: pileCh + 16
        });
      }
    }

    const discCenterX = discBaseX + (Math.max(0, Math.min(3, rm.discard.length) - 1) * fanStep) * 0.5;
    const discLbl = _enRmTbl ? `Discard (${rm.discard.length})` : `Buangan (${rm.discard.length})`;
    c.font = '800 10.5px GNWMarks,"Zen Maru Gothic", sans-serif';
    const dwPill = Math.max(82, c.measureText(discLbl).width + 14);
    c.fillStyle = 'rgba(18, 12, 8, 0.82)';
    c.beginPath(); c.roundRect(discCenterX - dwPill * 0.5, pileY + pileCh * 0.5 + 8, dwPill, 20, 9); c.fill();
    c.fillStyle = '#faf3e0';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(discLbl, discCenterX, pileY + pileCh * 0.5 + 18.5);

    // Human Player's Own Laid-Down Meld Groups (Independent Groups, Auto-Scaled to Fit Width!)
    const botPl = rm.players[activeHumanSeat];
    if (botPl && botPl.melds && botPl.melds.length > 0 && rm.phase !== 'curtain') {
      c.save();
      const maxAvailW = w - 24;
      const gap = 6;
      let fontSize = 10;
      c.font = `800 ${fontSize}px GNWMarks,"Zen Maru Gothic", sans-serif`;
      const groups = botPl.melds.map(m => ({
        label: `${m.type === 'SERI' ? 'Seri' : 'Kembang'}: ${m.cards.map(x => rmCardLabel(x)).join(' ')} (+${m.points})`,
        isSeri: m.type === 'SERI'
      }));
      let rawWidths = groups.map(g => c.measureText(g.label).width + 14);
      let sumW = rawWidths.reduce((a, b) => a + b, 0) + (groups.length - 1) * gap;
      const fitScale = sumW > maxAvailW ? (maxAvailW / sumW) : 1;
      const widths = rawWidths.map(rw => rw * fitScale);
      sumW = widths.reduce((a, b) => a + b, 0) + (groups.length - 1) * gap;

      let curX = (w - sumW) * 0.5;
      groups.forEach((grp, idx) => {
        const gw = widths[idx];
        c.fillStyle = 'rgba(15, 23, 42, 0.88)';
        c.beginPath(); c.roundRect(curX, meldStripY, gw, 22, 9); c.fill();
        c.strokeStyle = grp.isSeri ? '#4ade80' : '#38bdf8';
        c.lineWidth = 1.5; c.stroke();
        c.fillStyle = grp.isSeri ? '#bbf7d0' : '#bae6fd';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(grp.label, curX + gw * 0.5, meldStripY + 11.5, Math.max(24, gw - 8));
        curX += gw + gap;
      });
      c.restore();
    }

    // Bottom Human Player Hand Tray
    c.fillStyle = 'rgba(18, 11, 7, 0.88)';
    c.beginPath(); c.roundRect(10, trayY, w - 20, trayH, 16); c.fill();
    c.strokeStyle = 'rgba(253, 230, 138, 0.28)';
    c.lineWidth = 1.6; c.stroke();

    rm.handRects = [];
    rm.sortRects = [];
    if (botPl) {
      const isMyTurn = (rm.turnSeat === activeHumanSeat && (rm.phase === 'draw' || rm.phase === 'meld-discard'));
      const roundMeldPts = botPl.melds.reduce((s, m) => s + m.points, 0);
      const isDealer = (rm.dealerSeat === activeHumanSeat);
      const hdrTxt = _enRmTbl ? `${isDealer ? ' ' : ''}${botPl.name} (${botPl.hand.length} cards • Table: +${roundMeldPts})` : `${isDealer ? ' ' : ''}${botPl.name} (${botPl.hand.length} kartu • Meja: +${roundMeldPts})`;
      c.fillStyle = isMyTurn ? '#fde047' : '#e2e8f0';
      c.font = '800 11px GNWMarks,"Zen Maru Gothic", sans-serif';
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(hdrTxt, 20, trayY + 15, w - 134);

      const sortBtns = [
        { id: 'suit', label: _enRmTbl ? 'Suit' : 'Jenis', x: w - 106 },
        { id: 'rank', label: _enRmTbl ? 'Rank' : 'Angka', x: w - 58 }
      ];
      sortBtns.forEach(sb => {
        c.fillStyle = 'rgba(255, 248, 220, 0.14)';
        c.beginPath(); c.roundRect(sb.x, trayY + 6, 42, 18, 7); c.fill();
        c.strokeStyle = 'rgba(253, 230, 138, 0.35)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#fef3c7';
        c.font = '800 9.5px GNWMarks,"Zen Maru Gothic", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(sb.label, sb.x + 21, trayY + 15.5);
        rm.sortRects.push({ mode: sb.id, x: sb.x - 2, y: trayY + 4, w: 46, h: 22 });
      });

      if (rm.phase === 'curtain') {
        c.fillStyle = 'rgba(253, 224, 71, 0.94)';
        c.font = '800 13px GNWMarks,"Zen Maru Gothic", sans-serif';
        c.textAlign = 'center';
        c.fillText(_enRmTbl ? `${botPl.name}'s cards are hidden. Pass the device and tap Reveal Cards!` : `Kartu ${botPl.name} disembunyikan. Oper HP lalu tekan Buka Kartu!`, w * 0.5, trayY + 72, w - 40);
      } else {
        let subLine = rm.statusNote || '';
        let subCol = '#cbd5e1';
        if (isMyTurn) {
          const sel = rmGetSelectedCards(botPl);
          if (rm.phase === 'draw' && rm.selectedDiscardDepth >= 0) {
            const opt = rm.cachedDiscardOpts.find(o => o.depth === rm.selectedDiscardDepth);
            if (opt) {
              subLine = _enRmTbl ? ` Ready to take ${rmCardLabel(opt.targetCard)} · ${opt.meldType} (+${opt.points})${opt.aboveCards.length ? ` + ${opt.aboveCards.length} cards to hand` : ''}` : ` Siap ambil ${rmCardLabel(opt.targetCard)} · ${opt.meldType} (+${opt.points})${opt.aboveCards.length ? ` + ${opt.aboveCards.length} kartu ke tangan` : ''}`;
              subCol = '#86efac';
            }
          } else if (rm.phase === 'meld-discard' && sel.length >= 3) {
            const vRes = rmValidateMeld(sel, botPl.hasSeri);
            if (vRes.valid && botPl.hand.length - sel.length >= 1) {
              subLine = _enRmTbl ? ` Valid ${vRes.type} (+${vRes.points} pts), Tap Meld ${vRes.type}!` : ` Valid ${vRes.type} (+${vRes.points} poin), Tap Turunin ${vRes.type}!`;
              subCol = '#86efac';
            } else if (vRes.valid) {
              subLine = _enRmTbl ? '! Keep at least 1 card to discard (Tutup Remi)!' : '! Sisakan minimal 1 kartu untuk dibuang (Tutup Remi)!';
              subCol = '#fca5a5';
            } else {
              subLine = ` ${vRes.reason}`;
              subCol = '#fca5a5';
            }
          } else if (rm.phase === 'meld-discard' && sel.length === 1) {
            if (botPl.hand.length === 1 && botPl.hasSeri && botPl.melds.length >= 1) {
              subLine = _enRmTbl ? ` READY FOR TUTUP REMI with ${rmCardLabel(sel[0])} (+${10 * rmCardPointValue(sel[0].rank)} bonus)!` : ` SIAP TUTUP REMI dengan ${rmCardLabel(sel[0])} (+${10 * rmCardPointValue(sel[0].rank)} bonus)!`;
              subCol = '#fde047';
            } else {
              subLine = _enRmTbl ? `Tap Discard ${rmCardLabel(sel[0])} to end turn, or select 3+ cards for Seri/Kembang` : `Tap Buang ${rmCardLabel(sel[0])} buat akhiri giliran, atau pilih 3+ kartu buat Seri/Kembang`;
              subCol = '#fde68a';
            }
          }
        }
        if (subLine) {
          c.fillStyle = subCol;
          c.font = '800 10.5px GNWMarks,"Zen Maru Gothic", sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(subLine, w * 0.5, trayY + 32, w - 28);
        }

        const count = botPl.hand.length;
        const availW = w - 34;
        const cardW = Math.max(40, Math.min(54, availW / Math.max(4.5, count * 0.72)));
        const cardH = cardW * 1.42;
        const stepX = count <= 1 ? 0 : Math.min(cardW * 0.86, (availW - cardW) / (count - 1));
        const totalW = cardW + stepX * Math.max(0, count - 1);
        const startX = (w - totalW) * 0.5 + cardW * 0.5;
        const baseY = trayY + 84;

        const previewOpt = (rm.phase === 'draw' && rm.selectedDiscardDepth >= 0)
          ? rm.cachedDiscardOpts.find(o => o.depth === rm.selectedDiscardDepth)
          : null;
        const previewHandSet = new Set(previewOpt ? previewOpt.handIndices : []);

        botPl.hand.forEach((card, idx) => {
          const isSel = rm.selectedUids.has(card.uid) || previewHandSet.has(idx);
          const tx = startX + idx * stepX;
          const rawFlip = rm.phase === 'dealing'
            ? Math.max(0, Math.min(1, (rm.dealT - idx * 0.08) / 0.42))
            : Math.max(0, Math.min(1, ((rm.revealT != null ? rm.revealT : 1) - idx * 0.06) / 0.45));
          const flipEase = 1 - Math.pow(1 - rawFlip, 3);
          const liftY = (isSel ? 13 : 0) + Math.sin(flipEase * Math.PI) * 10;
          const ty = baseY - liftY;

          rmDrawPlayingCard(c, tx, ty, cardW, cardH, card, flipEase, sk, {
            glowColor: isSel ? (previewHandSet.has(idx) ? '#4ade80' : '#fde047') : null,
            borderColor: isSel ? (previewHandSet.has(idx) ? '#22c55e' : '#facc15') : '#332920',
            borderWidth: isSel ? 2.5 : 1.4
          });

          const hitW = (idx === count - 1) ? cardW : Math.max(24, stepX);
          rm.handRects.push({
            idx,
            uid: card.uid,
            x: tx - cardW * 0.5,
            y: ty - cardH * 0.5 - 6,
            w: hitW,
            h: cardH + 14
          });
        });
      }
    }

    rm.flyAnims.forEach(fa => {
      const u = Math.max(0, Math.min(1, fa.t / fa.dur));
      const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const curX = fa.srcX + (fa.dstX - fa.srcX) * ease;
      const curY = fa.srcY + (fa.dstY - fa.srcY) * ease - Math.sin(u * Math.PI) * 32;
      const flip = fa.faceUp ? Math.min(1, u * 1.6) : 0;
      rmDrawPlayingCard(c, curX, curY, pileCw, pileCh, fa.card, flip, sk, {
        glowColor: '#fde047',
        borderColor: '#facc15',
        borderWidth: 2.2
      });
    });

    if (rm.bannerText && (rm.phase === 'round-over' || rm.phase === 'ended')) {
      rmDrawCenterBanner(c, tableCx, tableCy, rm.bannerText, rm.bannerSub, rm.bannerCol, w);
    }

    rm.popTexts.forEach(ft => {
      gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#fde047', ft.life / Math.max(0.01, ft.maxLife), { size: ft.size || 21 });
    });
    rm.particles.forEach(pt => {
      c.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
      c.fillStyle = pt.col;
      c.fillRect(pt.x - pt.sz * 0.5, pt.y - pt.sz * 0.5, pt.sz, pt.sz * 0.65);
    });
    c.globalAlpha = 1;
  }

  function rmDrawCenterBanner(c, cx, cy, mainTxt, subTxt, col, w) {
    const bw = Math.min(w - 32, 336);
    const bh = 60;
    const anim = typeof rm.bannerAnimT === 'number' ? rm.bannerAnimT : 1;
    const ease = 1 - Math.pow(1 - Math.max(0, Math.min(1, anim)), 3);
    const dy = (1 - ease) * 14;
    c.save();
    c.globalAlpha = Math.max(0.05, ease);
    c.translate(0, dy);
    gnThPill(c, cx - bw * 0.5, cy - bh * 0.5, bw, bh, 16, col);
    c.strokeStyle = col;
    c.lineWidth = 2.2; c.beginPath(); c.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 16); c.stroke();
    c.fillStyle = gnTh().ink;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 15.5px GNWMarks,"Zen Maru Gothic", system-ui, sans-serif';
    c.fillText(mainTxt, cx, cy - 11, bw - 20);
    c.fillStyle = gnTh().dim || '#475569';
    c.font = '800 11px GNWMarks,"Zen Maru Gothic", system-ui, sans-serif';
    c.fillText(subTxt, cx, cy + 13, bw - 20);
    c.restore();
  }

  /* =====================================================================
     9. INTERACTIVE 9-STEP TUTORIAL
     ===================================================================== */
  const RM_TUTORIAL_STEPS = [
    {
      title: '1. Pembagian Kartu',
      desc: 'Setiap pemain (2–4 pemain) dibagikan 7 kartu dari dek standar 52 kartu (tanpa Joker). Sisa kartu menjadi Tumpukan Kartu di tengah meja.',
      cards: [{ t: '52', s: 'Dek', cls: 'back' }, { t: '7', s: 'Kartu', cls: 'ok' }],
      tag: '52 Kartu • 7 Kartu / Pemain'
    },
    {
      title: '2. Tumpukan & Kartu Buangan',
      desc: 'Di tengah meja ada Tumpukan Kartu (ketutup) dan Kartu Buangan (kebuka). Bandar mulai giliran pertama dengan ambil dari Tumpukan.',
      cards: [{ t: 'Tumpuk', s: 'Tertutup', cls: 'back' }, { t: '5', cls: '' }, { t: '8', cls: '' }, { t: 'K', cls: 'ok' }],
      tag: '2 Tumpukan Utama di Meja'
    },
    {
      title: '3. Menyusun SERI (Urutan)',
      desc: 'SERI adalah 3+ kartu berurutan sesama jenis: angka 2–10 berurutan (contoh 4 5 6) atau gambar J-Q-K sesama jenis. Kartu As dan 10-J-Q TIDAK SAH!',
      cards: [{ t: '4', cls: 'ok' }, { t: '5', cls: 'ok' }, { t: '6', cls: 'ok' }, { t: 'A-2-3', s: '', cls: 'bad' }],
      tag: 'As Tidak Boleh Masuk Seri!'
    },
    {
      title: '4. Menyusun KEMBANG (Set)',
      desc: 'KEMBANG adalah 3 atau 4 kartu berbeda jenis dengan angka/gambar yang sama (contoh 7 7 7 atau A A A). Kartu As BOLEH dipakai di Kembang.',
      cards: [{ t: 'A', cls: 'ok' }, { t: 'A', cls: 'ok' }, { t: 'A', cls: 'ok' }],
      tag: '3–4 Kartu Sama Angka'
    },
    {
      title: '5. Wajib SERI Dulu Sebelum Kembang',
      desc: 'Aturan khas Remi Indonesia: kombinasi PERTAMA yang kamu turunkan wajib berupa SERI! Setelah punya Seri di meja, barulah kamu boleh menurunkan Kembang.',
      cards: [{ t: '3 4 5', s: 'Seri #1', cls: 'ok' }, { t: '9 9 9', s: 'Kembang', cls: 'ok' }],
      tag: 'Seri Dulu · Baru Kembang'
    },
    {
      title: '6. Ambil 3 Kartu Buangan Teratas',
      desc: 'Kamu boleh mengambil 1 dari 3 kartu buangan teratas HANYA JIKA langsung digabung dengan minimal 2 kartu di tangan menjadi kombinasi sah dan langsung diturunkan. Kartu di atasnya masuk ke tanganmu!',
      cards: [{ t: 'Buang #3', s: 'Turun', cls: 'ok' }, { t: 'Buang #2', s: '+Tangan', cls: '' }, { t: 'Buang #1', s: '+Tangan', cls: '' }],
      tag: 'Langsung Turun + Sisa 1 Kartu Buang'
    },
    {
      title: '7. Tidak Bisa Menambah Kartu ke Kombinasi',
      desc: 'Kombinasi yang sudah turun di meja bersifat tetap dan terpisah per pemain. Pemain tidak bisa menambahkan kartu satuan ke kombinasi yang sudah ada.',
      cards: [{ t: '2 3 4', s: 'Terkunci', cls: 'ok' }, { t: '+ 5', s: '', cls: 'bad' }],
      tag: 'Tanpa Sistem Sambung Kartu (No Lay-Off)'
    },
    {
      title: '8. Buang Kartu & Tutup Remi',
      desc: 'Setiap giliran WAJIB diakhiri membuang 1 kartu. Jika semua kartu lain sudah turun menjadi kombinasi sah dan tersisa 1 kartu terakhir untuk dibuang, kamu menang dengan TUTUP REMI!',
      cards: [{ t: 'Seri', s: '', cls: 'ok' }, { t: 'Kembang', s: '', cls: 'ok' }, { t: 'Buang 1', s: '', cls: 'ok' }],
      tag: 'Wajib Ada 1 Kartu Penutup!'
    },
    {
      title: '9. Perhitungan Skor & Bonus',
      desc: '2–10 = 5 poin, J/Q/K = 10 poin, As = 15 poin. Kombinasi di meja bernilai (+), sisa kartu di tangan bernilai (-). Penutup ronde mendapat bonus 10× nilai kartu penutup!',
      cards: [{ t: '2–10', s: '5 poin', cls: 'ok' }, { t: 'J Q K', s: '10 poin', cls: 'ok' }, { t: 'As', s: '15 (×10)', cls: 'ok' }],
      tag: 'Bonus Tutup: +50 / +100 / +150'
    }
  ];

  let rmTutStep = 0;

  function rmRenderTutorialStep(stepIdx) {
    const en = typeof settings !== 'undefined' && settings.lang === 'en';
    const RM_TUTORIAL_STEPS_EN = [
      {
        title: '1. Dealing the Cards',
        desc: 'Each player (2–4 players) is dealt 7 cards from a standard 52-card deck (no Jokers). The remaining cards form the Stock Pile in the center.',
        cards: [{ t: '52', s: 'Deck', cls: 'back' }, { t: '7', s: 'Cards', cls: 'hi' }],
        tag: '52 Cards • 7 Cards / Player'
      },
      {
        title: '2. Stock & Discard Piles',
        desc: 'In the center are the face-down Stock Pile and face-up Discard Pile. The dealer starts the first turn by drawing from the Stock Pile.',
        cards: [{ t: 'Stock', s: 'Face-Down', cls: 'back' }, { t: '5', cls: '' }, { t: '8', cls: '' }, { t: 'K', cls: 'hi' }],
        tag: '2 Main Piles on Table'
      },
      {
        title: '3. Building a SERI (Sequence)',
        desc: 'A SERI is 3+ consecutive cards of the same suit: numbers 2–10 in order (e.g., 4 5 6) or J-Q-K of the same suit. Aces and 10-J-Q are NOT valid!',
        cards: [{ t: '4', cls: 'hi' }, { t: '5', cls: 'hi' }, { t: '6', cls: 'hi' }, { t: 'A-2-3', s: '', cls: 'bad' }],
        tag: 'Aces Cannot Be Used in a Seri!'
      },
      {
        title: '4. Building a KEMBANG (Set)',
        desc: 'A KEMBANG is 3 or 4 cards of the same rank in different suits (e.g., 7 7 7 or A A A). Aces ARE allowed in a Kembang.',
        cards: [{ t: 'A', cls: 'hi' }, { t: 'A', cls: 'hi' }, { t: 'A', cls: 'hi' }],
        tag: '3–4 Cards of Same Rank'
      },
      {
        title: '5. Mandatory SERI Before Kembang',
        desc: 'Signature Indonesian Remi rule: your FIRST meld on the table MUST be a SERI! Once you have a Seri down, you may meld Kembang sets.',
        cards: [{ t: '3 4 5', s: 'Seri #1', cls: 'hi' }, { t: '9 9 9', s: 'Kembang', cls: 'hi' }],
        tag: 'Seri First · Then Kembang'
      },
      {
        title: '6. Drawing Top 3 Discard Cards',
        desc: 'You may take 1 of the top 3 discard cards ONLY IF you immediately combine it with at least 2 hand cards into a valid meld. Any cards above it go into your hand!',
        cards: [{ t: 'Discard #3', s: 'Meld', cls: 'hi' }, { t: 'Discard #2', s: '+Hand', cls: '' }, { t: 'Discard #1', s: '+Hand', cls: '' }],
        tag: 'Instant Meld + 1 Card Left to Discard'
      },
      {
        title: '7. No Laying Off on Existing Melds',
        desc: 'Melds already placed on the table are locked per player. Players cannot add single cards onto existing melds.',
        cards: [{ t: '2 3 4', s: 'Locked', cls: 'hi' }, { t: '+ 5', s: '', cls: 'bad' }],
        tag: 'No Lay-Off Rule'
      },
      {
        title: '8. Discarding & Closing (Tutup Remi)',
        desc: 'Every turn MUST end by discarding 1 card. If all your other cards are melded and you have 1 final card left to discard, you win by TUTUP REMI!',
        cards: [{ t: 'Seri', s: '', cls: 'hi' }, { t: 'Kembang', s: '', cls: 'hi' }, { t: 'Discard 1', s: '', cls: 'hi' }],
        tag: 'Must Have 1 Final Closing Card!'
      },
      {
        title: '9. Scoring & Closing Bonus',
        desc: '2–10 = 5 pts, J/Q/K = 10 pts, Ace = 15 pts. Table melds score (+), remaining hand cards score (-). Closing the round earns a 10× bonus on your closing card!',
        cards: [{ t: '2–10', s: '5 pts', cls: 'hi' }, { t: 'J Q K', s: '10 pts', cls: 'hi' }, { t: 'Ace', s: '15 (×10)', cls: 'hi' }],
        tag: 'Closing Bonus: +50 / +100 / +150'
      }
    ];
    const steps = en ? RM_TUTORIAL_STEPS_EN : RM_TUTORIAL_STEPS;
    rmTutStep = Math.max(0, Math.min(steps.length - 1, stepIdx));
    const item = steps[rmTutStep];
    const badge = document.getElementById('rm-tut-badge');
    const title = document.getElementById('rm-tut-title');
    const vis = document.getElementById('rm-tut-visual');
    const desc = document.getElementById('rm-tut-desc');
    const prevBtn = document.getElementById('btn-rm-tut-prev');
    const nextBtn = document.getElementById('btn-rm-tut-next');

    if (badge) badge.textContent = en ? `Remi Guide • ${rmTutStep + 1}/${steps.length}` : `Panduan Remi • ${rmTutStep + 1}/${steps.length}`;
    if (title) title.textContent = item.title;
    if (desc) desc.textContent = item.desc;
    if (vis) {
      const cardsHtml = item.cards.map(c => {
        const isRed = c.t.includes('') || c.t.includes('');
        const inner = c.s
          ? `<span class="rm-mc-top">${c.t}</span><span class="rm-mc-sub">${c.s}</span>`
          : `<span class="rm-mc-top">${c.t}</span>`;
        return `<div class="rm-mini-card ${c.cls} ${isRed ? 'red' : ''}">${inner}</div>`;
      }).join('');
      vis.innerHTML = `<div class="rm-tut-cards">${cardsHtml}</div><span class="rm-tut-tag">${item.tag}</span>`;
    }
    if (prevBtn) prevBtn.style.visibility = rmTutStep === 0 ? 'hidden' : 'visible';
    if (nextBtn) nextBtn.textContent = rmTutStep === steps.length - 1 ? (en ? 'Start Playing!' : 'Mulai Main!') : (en ? 'Next ' : 'Lanjut ');
  }

  /* =====================================================================
     10. INPUT & BUTTON EVENT BINDINGS
     ===================================================================== */
  function rmHandlePrimaryAction() {
    sound.unlock();
    if (rm.phase === 'curtain') {
      rm.phase = 'draw';
      rm.revealT = 0;
      rmRefreshDiscardOptions();
      rmUpdateDock();
      return;
    }
    if (rm.phase === 'round-over') {
      if (rm.matchEndTimer > 0 || rm.pendingMatchEnd) return;
      rm.roundNum += 1;
      rmStartRound();
      return;
    }
    const curPl = rm.players[rm.turnSeat];
    if (!curPl || !curPl.isHuman) return;

    if (rm.phase === 'draw') {
      if (rm.selectedDiscardDepth >= 0) {
        const opt = rm.cachedDiscardOpts.find(o => o.depth === rm.selectedDiscardDepth);
        if (opt) rmExecuteTakeDiscard(rm.turnSeat, opt);
        return;
      }
      if (rm.stock.length > 0) {
        rmExecuteDrawStock(rm.turnSeat);
      } else {
        rmResolveRound(-1, null);
      }
      return;
    }

    if (rm.phase === 'meld-discard') {
      const sel = rmGetSelectedCards(curPl);
      if (sel.length >= 3) {
        rmExecuteMeldSelected(rm.turnSeat);
      } else if (sel.length === 1) {
        rmExecuteDiscard(rm.turnSeat, sel[0].uid);
      }
    }
  }

  function rmHandleSecondaryAction() {
    sound.unlock();
    sound.playUiTap();
    if (rm.phase === 'draw' && rm.selectedDiscardDepth >= 0) {
      rm.selectedDiscardDepth = -1;
      rmUpdateDock();
      return;
    }
    if (rm.phase === 'meld-discard') {
      rm.selectedUids.clear();
      rmUpdateDock();
    }
  }

  if (rmCanvas) {
    rmCanvas.addEventListener('pointerdown', (e) => {
      if (activeView !== 'remi') return;
      sound.unlock();
      const rect = rmCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const curPl = rm.players[rm.turnSeat];
      if (!curPl || !curPl.isHuman) return;

      if (rm.sortRects) {
        for (const sr of rm.sortRects) {
          if (x >= sr.x && x <= sr.x + sr.w && y >= sr.y && y <= sr.y + sr.h) {
            sound.playCardSlide('sort', curPl.hand.length);
            doVibrate([6, 18, 8]);
            curPl.hand = sr.mode === 'suit' ? rmSortCardsBySuit(curPl.hand) : rmSortCardsByRank(curPl.hand);
            rm.selectedUids.clear();
            rm.selectedDiscardDepth = -1;
            if (rm.phase === 'draw') rmRefreshDiscardOptions();
            rmUpdateDock();
            return;
          }
        }
      }

      if (rm.phase === 'meld-discard') {
        for (let i = rm.handRects.length - 1; i >= 0; i--) {
          const hr = rm.handRects[i];
          if (x >= hr.x && x <= hr.x + hr.w && y >= hr.y && y <= hr.y + hr.h) {
            sound.playCardSlide('select', 1);
            doVibrate(5);
            if (rm.selectedUids.has(hr.uid)) rm.selectedUids.delete(hr.uid);
            else rm.selectedUids.add(hr.uid);
            rmUpdateDock();
            return;
          }
        }
      }

      if (rm.phase === 'draw') {
        if (rm.stockRect && x >= rm.stockRect.x && x <= rm.stockRect.x + rm.stockRect.w && y >= rm.stockRect.y && y <= rm.stockRect.y + rm.stockRect.h) {
          if (rm.stock.length > 0) rmExecuteDrawStock(rm.turnSeat);
          else showToast('Tumpukan kartu sudah habis!', 1500);
          return;
        }
        for (let i = rm.discardRects.length - 1; i >= 0; i--) {
          const dr = rm.discardRects[i];
          if (x >= dr.x && x <= dr.x + dr.w && y >= dr.y && y <= dr.y + dr.h) {
            const opt = rm.cachedDiscardOpts.find(o => o.depth === dr.depth);
            if (!opt) {
              sound.playStoneThud(200);
              const anySetOnly = !curPl.hasSeri && rmFindDiscardTakeOptions(curPl.hand, rm.discard, dr.depth, true).length > 0;
              showToast(anySetOnly
                ? 'Kartu buangan ini hanya jadi Kembang, wajib Seri dulu!'
                : 'Kartu buangan hanya bisa diambil jika langsung jadi kombinasi sah + sisa 1 kartu buang!', 2100);
              return;
            }
            if (rm.selectedDiscardDepth === dr.depth) {
              rmExecuteTakeDiscard(rm.turnSeat, opt);
            } else {
              sound.playUiTap();
              rm.selectedDiscardDepth = dr.depth;
              rmUpdateDock();
            }
            return;
          }
        }
      }
    });
  }

  document.getElementById('btn-rm-action-primary')?.addEventListener('click', rmHandlePrimaryAction);
  document.getElementById('btn-rm-action-secondary')?.addEventListener('click', rmHandleSecondaryAction);

  document.getElementById('btn-rmm-back')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
  document.getElementById('btn-rmm-settings')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('remiMenu'); });
  document.getElementById('btn-rmm-continue')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch('level', meta.rmLevels.highestUnlocked); });
  document.getElementById('btn-rm-pvp-quick')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPartyPicker('remi'); });
  document.getElementById('btn-rm-daily')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch('daily', 1); });
  document.getElementById('btn-rm-endless')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch('endless', 1); });
  document.getElementById('btn-rmm-start')?.addEventListener('click', () => {
    sound.unlock(); sound.playUiTap();
    startRemiMatch(rmSetup.type === 'pvp' ? 'free-pvp' : 'free-bot', 1, {
      count: rmSetup.count,
      aiDiff: rmSetup.aiDiff,
      format: rmSetup.format,
      fromSetup: true
    });
  });

  document.querySelectorAll('#rm-free-type-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); rmSetup.type = b.dataset.rmType; rmSyncSetupUI(); }));
  document.querySelectorAll('#rm-count-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); rmSetup.count = Number(b.dataset.rmCnt) || 2; rmSyncSetupUI(); }));
  document.querySelectorAll('#rm-ai-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); rmSetup.aiDiff = b.dataset.rmAi || 'normal'; rmSyncSetupUI(); }));
  document.querySelectorAll('#rm-dealer-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); rmSetup.dealerMode = b.dataset.rmDealer || 'random'; rmSyncSetupUI(); }));
  document.querySelectorAll('#rm-fmt-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); rmSetup.format = b.dataset.rmFmt || 'single'; rmSyncSetupUI(); }));

  document.getElementById('btn-rm-pause')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
  document.getElementById('btn-rm-menu')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
  document.getElementById('btn-rm-help')?.addEventListener('click', () => {
    sound.unlock(); sound.playUiTap();
    if (typeof gnCoachOpen === 'function') { gnCoachOpen('remi'); return; }
    if (rm.phase !== 'paused') rm.phaseBeforePause = rm.phase;
    rm.phase = 'paused';
    document.getElementById('overlay-rm-intro').classList.remove('hidden');
  });
  document.getElementById('btn-rm-restart')?.addEventListener('click', () => {
    sound.unlock(); sound.playUiTap();
    startRemiMatch(rm.mode, rm.level, { count: rm.players.length, aiDiff: rm.aiDiff, format: rm.format, names: rm.mode === 'free-pvp' ? rm.players.map(p => p.name) : undefined });
  });

  const closeRmTutorial = () => {
    sound.unlock(); sound.playUiTap();
    settings.seenRmTutorial = true; saveSettings();
    document.getElementById('overlay-rm-intro').classList.add('hidden');
    rm.phase = rm.phaseBeforePause || 'dealing';
  };
  document.getElementById('btn-rm-tut-skip')?.addEventListener('click', closeRmTutorial);
  document.getElementById('btn-rm-tut-prev')?.addEventListener('click', () => {
    sound.unlock(); sound.playUiTap();
    rmRenderTutorialStep(rmTutStep - 1);
  });
  document.getElementById('btn-rm-tut-next')?.addEventListener('click', () => {
    if (rmTutStep >= RM_TUTORIAL_STEPS.length - 1) closeRmTutorial();
    else { sound.unlock(); sound.playUiTap(); rmRenderTutorialStep(rmTutStep + 1); }
  });

  document.getElementById('btn-rm-end-next')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch('level', rm.level + 1); });
  document.getElementById('btn-rm-end-again')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch(rm.mode, rm.level, { count: rm.players.length, aiDiff: rm.aiDiff, format: rm.format, names: rm.mode === 'free-pvp' ? rm.players.map(p => p.name) : undefined }); });
  document.getElementById('btn-rm-end-replay')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startRemiMatch(rm.mode, rm.level, { count: rm.players.length, aiDiff: rm.aiDiff, format: rm.format, names: rm.mode === 'free-pvp' ? rm.players.map(p => p.name) : undefined }); });
  document.getElementById('btn-rm-end-menu')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('remiMenu'); });
  document.getElementById('btn-rm-end-quit')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });

  window.RemiEngine = {
    cardPointValue: rmCardPointValue,
    createDeck: rmCreateDeck,
    shuffle: rmShuffle,
    validateSeri: rmValidateSeri,
    validateSet: rmValidateSet,
    validateMeld: rmValidateMeld,
    findDiscardTakeOptions: rmFindDiscardTakeOptions,
    findAllHandMelds: rmFindAllHandMelds,
    computeRoundScores: rmComputeRoundScores,
    aiChooseDraw: rmAiChooseDraw,
    aiPlanTurn: rmAiPlanTurn
  };

  Object.assign(window, { rm, rmView, rmRender, rmResize, rmSetup, rmUpdate, renderRemiMenu, startRemiMatch, rmDrawCenterBanner });
  if (window._gnMarkGameReady) window._gnMarkGameReady('remi');
})();
