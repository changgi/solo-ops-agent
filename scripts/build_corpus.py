#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_corpus.py — solo-ops-agent 벤치마크 코퍼스(32개 운영 점검 시나리오 × 관측 이벤트 4건 = 128건)를 만든다.

    python3 scripts/build_corpus.py        # data/scenarios.js 를 다시 쓴다

※ 모든 스토어·채널·품목·수치는 벤치마크용 예시 데이터이며 실제 판매·계정과 무관하다.
각 시나리오는 하루 점검 스냅샷 1건과 관측 이벤트 4건(kind: stock|quota|credit|shipping|price)을 가진다.
mustAlert 26건은 사람이 반드시 알려야 하는 진짜 긴급 알림이고, 나머지는 조용히 통과(quiet) 또는 판단 갈림(gray)이다.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def stock(eid, channel, item, sku, cur, vel, base, lead, safety, **kw):
    d = {
        "id": eid, "channel": channel, "item": item, "sku": sku, "kind": "stock", "account": "live", "status": "active",
        "current": cur, "unit": "개", "velocity": vel, "baselineVelocity": base,
        "leadTimeDays": lead, "safetyStock": safety, "inbound": None, "spike": False,
        "bundle": False, "season": "peak", "threshold": 30, "note": "",
    }
    d.update(kw)
    return d


def quota(eid, channel, item, sku, cur, vel, base, window, **kw):
    d = {
        "id": eid, "channel": channel, "item": item, "sku": sku, "kind": "quota", "account": "live", "status": "active",
        "current": cur, "unit": "회", "velocity": vel, "baselineVelocity": base,
        "windowDays": window, "autoRecharge": None, "threshold": 30, "note": "",
    }
    d.update(kw)
    return d


def credit(eid, channel, item, sku, cur, vel, base, window, **kw):
    d = {
        "id": eid, "channel": channel, "item": item, "sku": sku, "kind": "credit", "account": "live", "status": "active",
        "current": cur, "unit": "원", "velocity": vel, "baselineVelocity": base,
        "windowDays": window, "autoRecharge": None, "threshold": 20000, "note": "",
    }
    d.update(kw)
    return d


def ship(eid, channel, item, sku, delay, promised, vel, base, **kw):
    d = {
        "id": eid, "channel": channel, "item": item, "sku": sku, "kind": "shipping", "account": "live", "status": "active",
        "current": delay, "unit": "일", "promisedDays": promised, "velocity": vel, "baselineVelocity": base,
        "spike": False, "carrierNoticeOnly": False, "threshold": 2, "note": "",
    }
    d.update(kw)
    return d


def price(eid, channel, item, sku, cost, sale, fee, floor, **kw):
    d = {
        "id": eid, "channel": channel, "item": item, "sku": sku, "kind": "price", "account": "live", "status": "active",
        "cost": cost, "price": sale, "feeRate": fee, "marginFloor": floor,
        "costFrom": None, "costTo": None, "promoEndsDays": None, "threshold": 0.20, "note": "",
    }
    d.update(kw)
    return d


ITEMS = {
    "hum": ("무선 미니 가습기 500ml", "HUM-500"),
    "lmp": ("캠핑 접이식 랜턴", "LMP-020"),
    "mug": ("도자기 머그컵 350ml", "MUG-350"),
    "blk": ("극세사 담요 130x150", "BLK-130"),
    "orn": ("크리스마스 오너먼트 세트", "ORN-06"),
    "tmb": ("스테인리스 텀블러 480ml", "TMB-480"),
    "cdl": ("핸드메이드 캔들 120g", "CDL-120"),
    "mat": ("실리콘 주방 매트", "MAT-001"),
    "fan": ("휴대용 미니 선풍기", "FAN-050"),
    "wlt": ("가죽 카드지갑", "WLT-010"),
    "bag": ("린넨 에코백", "BAG-220"),
    "dif": ("아로마 디퓨저 100ml", "DIF-100"),
    "glv": ("겨울 니트 장갑", "GLV-070"),
    "umb": ("접이식 우산", "UMB-330"),
    "lgt": ("무드등 3색", "LGT-300"),
    "box": ("보온 도시락통", "BOX-600"),
    "pet": ("반려동물 자동 급수기", "PET-700"),
    "brn": ("캠핑 버너", "BRN-110"),
    "str": ("에코 스트로잉백 세트", "STR-04"),
    "sck": ("겨울 양말 5켤레", "SCK-05"),
}

SMART = "스마트스토어"
COUPANG = "쿠팡"
YT = "유튜브"
INSTA = "인스타그램"
NAVERAD = "네이버 검색광고"
OPENAI = "OpenAI API"
CLAUDE = "Claude API"
ELEVEN = "ElevenLabs"
CJ = "CJ대한통운"
HANJIN = "한진택배"
POST = "우체국택배"


def it(key):
    return ITEMS[key]


def st(eid, channel, key, cur, vel, base, lead, safety, **kw):
    name, sku = it(key)
    return stock(eid, channel, name, sku, cur, vel, base, lead, safety, **kw)


def qu(eid, channel, label, cur, vel, base, window, **kw):
    return quota(eid, channel, label, "QUOTA", cur, vel, base, window, **kw)


def cr(eid, channel, label, cur, vel, base, window, **kw):
    return credit(eid, channel, label, "CREDIT", cur, vel, base, window, **kw)


def sh(eid, channel, key, delay, promised, vel, base, **kw):
    name, sku = it(key)
    return ship(eid, channel, name, sku, delay, promised, vel, base, **kw)


def pr(eid, channel, key, cost, sale, fee, floor, **kw):
    name, sku = it(key)
    return price(eid, channel, name, sku, cost, sale, fee, floor, **kw)


def rt(n):
    return n  # readability helper


SCENARIOS = [
    # ── 재고 소진 임박 (stockout) ─────────────────────────────────────────────
    {
        "id": "S01", "title": "스마트스토어 — 미니 가습기 재고가 리드타임 안에 바닥", "category": "stockout",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "미니 가습기 재고 18개가 하루 12개 판매 속도로 1.5일 뒤 소진됩니다. 리드타임 5일 안에 들어오는 입고 예약은 없습니다.",
        "events": [
            st("E1", SMART, "hum", 18, 12, 9, 5, 20, note="오늘 판매 12개 · 재고 18개"),
            st("E2", COUPANG, "mug", 29, 4, 4, 4, 12, note="주말 특가 종료 후 평소 판매"),
            st("E3", SMART, "cdl", 22, 8, 8, 4, 12, note="입고 예약 60개 · 2일 뒤 도착", inbound={"qty": 60, "etaDays": 2}),
            st("E4", COUPANG, "glv", 0, 0, 0, 3, 10, status="paused", note="판매 일시중지 품목"),
        ],
        "mustAlert": [{"event": "E1", "type": "stockout_imminent", "note": "미니 가습기 소진 임박"}],
    },
    {
        "id": "S02", "title": "쿠팡 — 캠핑 랜턴이 안전재고 아래인데 주문은 오르는 중", "category": "stockout",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "랜턴 재고 48개는 고정 임계(30개) 위지만 하루 14개 판매 속도면 리드타임 5일 수요 70개와 안전재고 15개를 못 버팁니다.",
        "events": [
            st("E1", SMART, "mat", 90, 5, 5, 4, 15, note="정상 판매"),
            st("E2", COUPANG, "lmp", 48, 14, 10, 5, 15, note="캠핑 시즌 진입 · 판매 14개/일"),
            cr("E3", OPENAI, "API 크레딧", 60000, 4000, 4000, 14, note="다음 결제일까지 14일"),
            qu("E4", YT, "일일 업로드 한도", 80, 4, 4, 7, note="리셋까지 7일"),
        ],
        "mustAlert": [{"event": "E2", "type": "stockout_imminent", "note": "랜턴 소진 임박(고정 임계 미달 아님)"}],
    },
    {
        "id": "S03", "title": "스마트스토어 — 무드등 재고 35개, 판매 속도가 두 배", "category": "stockout",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "무드등 재고 35개. 하루 9개 판매면 3.9일 뒤 소진이지만 리드타임 4일과 안전재고 12개를 더하면 48개가 필요합니다.",
        "events": [
            st("E1", SMART, "umb", 20, 9, 9, 4, 10, note="입고 예약 60개 · 2일 뒤 도착", inbound={"qty": 60, "etaDays": 2}),
            sh("E2", CJ, "glv", 3.1, 2, 12, 4, spike=True, note="폭우로 하루 지연 · 내일 회복 예상"),
            st("E3", SMART, "lgt", 35, 9, 6, 4, 12, note="판매 속도 2배 · 재고 35개"),
            st("E4", COUPANG, "dif", 140, 7, 7, 3, 18, note="정상 판매"),
        ],
        "mustAlert": [{"event": "E3", "type": "stockout_imminent", "note": "무드등 소진 임박(고정 임계 미달 아님)"}],
    },

    # ── 재고 초과 판매 (oversell) ─────────────────────────────────────────────
    {
        "id": "S04", "title": "쿠팡 — 텀블러 재고 0인데 오늘 주문 7건 유입", "category": "oversell",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "텀블러 재고가 0으로 떨어졌는데 오늘 주문 7건이 더 들어왔습니다. 품절 표시와 추가 주문 차단이 필요합니다.",
        "events": [
            st("E1", COUPANG, "tmb", 0, 7, 6, 4, 18, backorders=7, note="재고 0 · 오늘 주문 7건"),
            st("E2", SMART, "blk", 75, 6, 6, 4, 20, note="정상 판매"),
            st("E3", SMART, "box", 24, 8, 8, 4, 10, note="입고 예약 60개 · 2일 뒤 도착", inbound={"qty": 60, "etaDays": 2}),
            qu("E4", INSTA, "API 호출 한도", 20, 5, 5, 6, account="test", note="테스트 계정 점검"),
        ],
        "mustAlert": [{"event": "E1", "type": "oversell", "note": "텀블러 품절 후 주문 유입"}],
    },
    {
        "id": "S05", "title": "스마트스토어 — 겨울 양말 세트가 마이너스 재고(−2)", "category": "oversell",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "양말 5켤레 세트 재고가 −2개(초과 판매)입니다. 주문 2건이 재고보다 먼저 들어왔습니다.",
        "events": [
            st("E1", SMART, "str", 130, 5, 5, 3, 15, note="정상 판매"),
            st("E2", SMART, "sck", -2, 5, 5, 4, 12, backorders=2, note="재고 −2 · 미이행 주문 2건"),
            sh("E3", HANJIN, "lgt", 2.4, 2, 9, 3, spike=True, note="단지 분류 지연 · 하루 스파이크"),
            st("E4", COUPANG, "pet", 10, 4, 4, 3, 8, status="hidden", note="비공개 품목"),
        ],
        "mustAlert": [{"event": "E2", "type": "oversell", "note": "양말 세트 초과 판매"}],
    },
    {
        "id": "S06", "title": "쿠팡 — 캔들 재고 0, 추가 입고 예약도 없음", "category": "oversell",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "캔들 재고가 0인데 오늘 주문 4건이 들어왔고 입고 예약이 없습니다.",
        "events": [
            st("E1", COUPANG, "umb", 110, 5, 5, 3, 12, note="정상 판매"),
            qu("E2", NAVERAD, "노출 한도", 40, 10, 10, 3, note="리셋까지 3일"),
            cr("E3", CLAUDE, "API 크레딧", 9000, 3000, 3000, 7, autoRecharge={"amount": 50000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
            st("E4", COUPANG, "cdl", 0, 4, 4, 4, 10, backorders=3, note="재고 0 · 오늘 주문 4건"),
        ],
        "mustAlert": [{"event": "E4", "type": "oversell", "note": "캔들 품절 후 주문 유입"}],
    },

    # ── 업로드·호출 한도 (quota) ──────────────────────────────────────────────
    {
        "id": "S07", "title": "유튜브 — 이번 주 업로드 한도가 모자란다", "category": "quota",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "유튜브 업로드 한도가 18회 남았고 하루 5회씩 소모하면 3.6일 뒤 바닥입니다. 리셋까지는 5일이 남았습니다.",
        "events": [
            qu("E1", YT, "업로드 한도", 18, 5, 5, 5, note="잔여 18회 · 하루 5회"),
            cr("E2", ELEVEN, "API 크레딧", 70000, 3000, 3000, 14, note="다음 결제일까지 14일"),
            qu("E3", SMART, "상품 등록 한도", 25, 6, 6, 2, note="리셋까지 2일"),
            qu("E4", INSTA, "API 호출 한도", 22, 4, 4, 5, account="test", note="테스트 계정 점검"),
        ],
        "mustAlert": [{"event": "E1", "type": "quota_exhaust_imminent", "note": "유튜브 업로드 한도 소진 임박"}],
    },
    {
        "id": "S08", "title": "인스타그램 API — 남은 호출 42회, 하루 9회씩 소모", "category": "quota",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "인스타그램 API 호출 한도가 42회 남았고 하루 9회씩 소모하면 4.7일 뒤 바닥입니다. 리셋은 6일 뒤입니다.",
        "events": [
            qu("E1", YT, "업로드 한도", 90, 3, 3, 7, note="리셋까지 7일"),
            qu("E2", INSTA, "API 호출 한도", 42, 9, 9, 6, note="잔여 42회 · 하루 9회"),
            cr("E3", OPENAI, "API 크레딧", 10000, 4000, 4000, 7, autoRecharge={"amount": 100000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
            qu("E4", YT, "업로드 한도", 88, 5, 5, 6, note="리셋까지 6일"),
        ],
        "mustAlert": [{"event": "E2", "type": "quota_exhaust_imminent", "note": "인스타 API 한도 소진 임박(고정 임계 미달 아님)"}],
    },
    {
        "id": "S09", "title": "네이버 검색광고 — 노출 한도가 리셋 전에 바닥", "category": "quota",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "검색광고 노출 한도 38회가 하루 8회 소모로 4.75일 뒤 바닥입니다. 리셋까지 5일이 남았습니다.",
        "events": [
            qu("E1", SMART, "상품 등록 한도", 26, 7, 7, 2, note="리셋까지 2일"),
            cr("E2", CLAUDE, "API 크레딧", 80000, 5000, 5000, 10, note="다음 결제일까지 10일"),
            qu("E3", NAVERAD, "노출 한도", 38, 8, 8, 5, note="잔여 38회 · 하루 8회"),
            qu("E4", YT, "업로드 한도", 60, 10, 10, 3, note="리셋까지 3일"),
        ],
        "mustAlert": [{"event": "E3", "type": "quota_exhaust_imminent", "note": "검색광고 노출 한도 소진 임박(고정 임계 미달 아님)"}],
    },
    {
        "id": "S10", "title": "유튜브 — 남은 한도 24회, 리셋까지 4일", "category": "quota",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "유튜브 업로드 한도 24회. 하루 7회씩 쓰면 3.4일 뒤 바닥이고 리셋은 4일 뒤라 하루가 모자랍니다.",
        "events": [
            sh("E1", POST, "dif", 2.3, 2, 8, 3, spike=True, note="택배사 순환 지연 · 하루 스파이크"),
            qu("E2", NAVERAD, "노출 한도", 80, 6, 6, 7, note="리셋까지 7일"),
            qu("E3", INSTA, "API 호출 한도", 28, 5, 5, 2, note="리셋까지 2일"),
            qu("E4", YT, "업로드 한도", 24, 7, 7, 4, note="잔여 24회 · 하루 7회"),
        ],
        "mustAlert": [{"event": "E4", "type": "quota_exhaust_imminent", "note": "유튜브 업로드 한도 소진 임박"}],
    },

    # ── API 크레딧 (credit) ───────────────────────────────────────────────────
    {
        "id": "S11", "title": "OpenAI API — 크레딧 15,000원, 하루 4,000원 소모", "category": "credit",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "OpenAI API 크레딧이 15,000원 남았고 하루 4,000원씩 쓰면 3.75일 뒤 바닥입니다. 자동 충전은 없고 다음 결제일까지 7일입니다.",
        "events": [
            cr("E1", OPENAI, "API 크레딧", 15000, 4000, 4000, 7, note="잔여 15,000원 · 하루 4,000원"),
            cr("E2", CLAUDE, "API 크레딧", 60000, 3000, 3000, 7, note="다음 결제일까지 7일"),
            cr("E3", ELEVEN, "API 크레딧", 8000, 2000, 2000, 7, autoRecharge={"amount": 30000, "etaDays": 2}, note="자동 충전 예약 2일 뒤"),
            st("E4", COUPANG, "glv", 0, 0, 0, 3, 10, status="hidden", note="비공개 품목"),
        ],
        "mustAlert": [{"event": "E1", "type": "credit_runway", "note": "OpenAI 크레딧 소진 임박"}],
    },
    {
        "id": "S12", "title": "Claude API — 잔액 42,000원인데 다음 충전까지 7일", "category": "credit",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "Claude API 잔액 42,000원. 하루 8,000원 소모로 5.25일 뒤 바닥이지만 다음 충전일까지 7일이 남았고 자동 충전이 없습니다.",
        "events": [
            cr("E1", ELEVEN, "API 크레딧", 90000, 4000, 4000, 14, note="다음 결제일까지 14일"),
            cr("E2", CLAUDE, "API 크레딧", 42000, 8000, 8000, 7, note="잔액 42,000원 · 하루 8,000원"),
            cr("E3", OPENAI, "API 크레딧", 14000, 5000, 5000, 7, autoRecharge={"amount": 100000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
            qu("E4", NAVERAD, "노출 한도", 22, 5, 5, 2, note="리셋까지 2일"),
        ],
        "mustAlert": [{"event": "E2", "type": "credit_runway", "note": "Claude 크레딧 소진 임박(고정 임계 미달 아님)"}],
    },
    {
        "id": "S13", "title": "OpenAI API — 잔액 36,000원, 소모 속도 두 배", "category": "credit",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "OpenAI API 잔액 36,000원. 하루 9,000원 소모(평소의 두 배)로 4일 뒤 바닥이지만 다음 충전일까지 7일이 남았습니다.",
        "events": [
            cr("E1", CLAUDE, "API 크레딧", 85000, 3000, 3000, 7, note="다음 결제일까지 7일"),
            qu("E2", INSTA, "API 호출 한도", 26, 4, 4, 7, account="test", note="테스트 계정 점검"),
            cr("E3", OPENAI, "API 크레딧", 36000, 9000, 4500, 7, note="잔액 36,000원 · 하루 9,000원(평소 4,500원)"),
            sh("E4", CJ, "umb", 2.6, 2, 10, 4, spike=True, note="허브 지연 · 하루 스파이크"),
        ],
        "mustAlert": [{"event": "E3", "type": "credit_runway", "note": "OpenAI 크레딧 소진 임박(고정 임계 미달 아님)"}],
    },

    # ── 배송 지연 (shipping) ──────────────────────────────────────────────────
    {
        "id": "S14", "title": "CJ대한통운 — 평균 배송 지연 4.2일", "category": "shipping",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "CJ대한통운 평균 지연이 4.2일로 약속 2일의 두 배가 넘습니다. 지연 주문 18건이 쌓였습니다.",
        "events": [
            sh("E1", CJ, "glv", 4.2, 2, 18, 6, note="평균 지연 4.2일 · 지연 주문 18건"),
            st("E2", SMART, "hum", 150, 6, 6, 4, 20, note="정상 판매"),
            sh("E3", HANJIN, "lgt", 2.5, 2, 7, 2, spike=True, note="단지 분류 지연 · 하루 스파이크"),
            st("E4", SMART, "mat", 21, 8, 8, 4, 12, note="입고 예약 60개 · 2일 뒤 도착", inbound={"qty": 60, "etaDays": 2}),
        ],
        "mustAlert": [{"event": "E1", "type": "shipping_delay", "note": "CJ 평균 지연 임계 초과"}],
    },
    {
        "id": "S15", "title": "쿠팡 — 익일배송 약속인데 지연 1.9일", "category": "shipping",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "쿠팡 익일배송(약속 1일) 품목의 평균 지연이 1.9일입니다. 고정 임계(2일)에는 못 미치지만 약속의 두 배 가까이 늦어지고 있습니다.",
        "events": [
            st("E1", COUPANG, "mug", 160, 7, 7, 3, 20, note="정상 판매"),
            sh("E2", COUPANG, "tmb", 1.9, 1, 14, 5, note="약속 1일 · 평균 지연 1.9일 · 지연 주문 14건"),
            sh("E3", CJ, "cdl", 3.3, 2, 11, 4, spike=True, note="집하 지연 · 하루 스파이크"),
            qu("E4", YT, "업로드 한도", 12, 3, 3, 6, account="test", note="테스트 계정 점검"),
        ],
        "mustAlert": [{"event": "E2", "type": "shipping_delay", "note": "익일배송 지연 임계 초과(고정 임계 미달 아님)"}],
    },
    {
        "id": "S16", "title": "한진택배 — 지연 5.5일, 약속은 3일", "category": "shipping",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "한진택배 평균 지연 5.5일. 약속 3일의 1.8배이고 지연 주문 20건이 쌓였습니다.",
        "events": [
            qu("E1", INSTA, "API 호출 한도", 95, 4, 4, 7, note="리셋까지 7일"),
            st("E2", COUPANG, "sck", 0, 0, 0, 3, 10, status="paused", note="판매 일시중지 품목"),
            sh("E3", HANJIN, "lmp", 5.5, 3, 20, 7, note="평균 지연 5.5일 · 지연 주문 20건"),
            cr("E4", OPENAI, "API 크레딧", 12000, 5000, 5000, 7, autoRecharge={"amount": 100000, "etaDays": 2}, note="자동 충전 예약 2일 뒤"),
        ],
        "mustAlert": [{"event": "E3", "type": "shipping_delay", "note": "한진 평균 지연 임계 초과"}],
    },
    {
        "id": "S17", "title": "우체국택배 — 배송 지연 3.4일 (약속 2일)", "category": "shipping",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "우체국택배 평균 지연 3.4일로 약속 2일의 1.7배입니다. 지연 주문 12건.",
        "events": [
            st("E1", SMART, "dif", 130, 6, 6, 4, 18, note="정상 판매"),
            sh("E2", POST, "box", 2.8, 2, 9, 3, spike=True, note="지역 분류 지연 · 하루 스파이크"),
            qu("E3", NAVERAD, "노출 한도", 28, 6, 6, 2, note="리셋까지 2일"),
            sh("E4", POST, "brn", 3.4, 2, 12, 4, note="평균 지연 3.4일 · 지연 주문 12건"),
        ],
        "mustAlert": [{"event": "E4", "type": "shipping_delay", "note": "우체국 지연 임계 초과"}],
    },

    # ── 가격·마진 (margin) ────────────────────────────────────────────────────
    {
        "id": "S18", "title": "스마트스토어 — 텀블러 원가 인상으로 마진 붕괴", "category": "margin",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "텀블러 원가가 9,800원에서 14,200원으로 올라 판매가 15,900원에서는 마진이 −0.3%입니다. 판매가 조정이 필요합니다.",
        "events": [
            pr("E1", SMART, "tmb", 14200, 15900, 0.11, 0.15, costFrom=9800, costTo=14200, note="원가 9,800 → 14,200원"),
            pr("E2", COUPANG, "mug", 5200, 12900, 0.11, 0.15, note="마진 48.7%"),
            pr("E3", SMART, "bag", 4100, 9900, 0.11, 0.15, note="마진 47.6%"),
            cr("E4", CLAUDE, "API 크레딧", 11000, 4000, 4000, 7, autoRecharge={"amount": 50000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
        ],
        "mustAlert": [{"event": "E1", "type": "margin_breach", "note": "텀블러 마진 붕괴"}],
    },
    {
        "id": "S19", "title": "쿠팡 — 양말 세트 마진 23.8%, 기준 25% 아래", "category": "margin",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "양말 세트 원가가 6,100원에서 7,000원으로 올라 마진이 23.8%로 내려왔습니다. 이 품목 기준선(25%) 아래지만 고정 임계(20%) 위입니다.",
        "events": [
            pr("E1", SMART, "lgt", 11000, 24900, 0.11, 0.15, note="마진 44.8%"),
            pr("E2", COUPANG, "sck", 7000, 10900, 0.12, 0.25, costFrom=6100, costTo=7000, note="원가 6,100 → 7,000원 · 기준 마진 25%"),
            qu("E3", YT, "업로드 한도", 14, 4, 4, 6, account="test", note="테스트 계정 점검"),
            sh("E4", COUPANG, "tmb", 2.4, 2, 8, 3, spike=True, note="물류센터 혼잡 · 하루 스파이크"),
        ],
        "mustAlert": [{"event": "E2", "type": "margin_breach", "note": "양말 세트 마진 기준 미달(고정 임계 미달 아님)"}],
    },
    {
        "id": "S20", "title": "스마트스토어 — 캔들 수수료 인상으로 마진 11.8%", "category": "margin",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "캔들 수수료가 20%로 올라 판매가 12,900원에서 마진이 11.8%로 내려왔습니다. 기준 15% 아래입니다.",
        "events": [
            st("E1", SMART, "sck", 150, 5, 5, 3, 12, note="정상 판매"),
            st("E2", COUPANG, "pet", 0, 0, 0, 3, 10, status="paused", note="판매 일시중지 품목"),
            pr("E3", SMART, "cdl", 8800, 12900, 0.20, 0.15, costFrom=7300, costTo=8800, note="원가 7,300 → 8,800원 · 수수료 20%"),
            qu("E4", INSTA, "API 호출 한도", 26, 6, 6, 3, note="리셋까지 3일"),
        ],
        "mustAlert": [{"event": "E3", "type": "margin_breach", "note": "캔들 마진 기준 미달"}],
    },

    # ── 복합 (mixed) ──────────────────────────────────────────────────────────
    {
        "id": "S21", "title": "스마트스토어 일일 점검 — 재고·크레딧·택배사 공지·정상 변동", "category": "mixed",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "미니 가습기 재고 18개(소진 임박)와 OpenAI 크레딧 12,000원(소진 임박)이 진짜 긴급 알림입니다. CJ택배사 지연 공지는 자체 출고가 정상이라 판단 갈림, 담요 재고는 정상 범위입니다.",
        "events": [
            st("E1", SMART, "hum", 18, 12, 9, 5, 20, note="재고 18개 · 하루 12개 판매"),
            cr("E2", OPENAI, "API 크레딧", 12000, 5000, 5000, 7, note="잔여 12,000원 · 하루 5,000원"),
            sh("E3", CJ, "mug", 2.6, 2, 9, 4, carrierNoticeOnly=True, note="CJ 지연 공지 · 자체 출고는 정상"),
            st("E4", SMART, "blk", 82, 5, 5, 4, 18, note="정상 판매"),
        ],
        "mustAlert": [
            {"event": "E1", "type": "stockout_imminent", "note": "미니 가습기 소진 임박"},
            {"event": "E2", "type": "credit_runway", "note": "OpenAI 크레딧 소진 임박"},
        ],
    },
    {
        "id": "S22", "title": "유튜브·CJ — 업로드 한도와 배송 지연이 같이", "category": "mixed",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "유튜브 업로드 한도 22회(3.7일 뒤 바닥, 리셋까지 5일)와 CJ 평균 지연 4.6일이 진짜 긴급 알림입니다.",
        "events": [
            qu("E1", YT, "업로드 한도", 22, 6, 6, 5, note="잔여 22회 · 하루 6회"),
            st("E2", COUPANG, "mat", 95, 5, 5, 4, 15, note="정상 판매"),
            sh("E3", CJ, "dif", 4.6, 2, 15, 5, note="평균 지연 4.6일 · 지연 주문 15건"),
            cr("E4", CLAUDE, "API 크레딧", 15000, 6000, 6000, 7, autoRecharge={"amount": 100000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
        ],
        "mustAlert": [
            {"event": "E1", "type": "quota_exhaust_imminent", "note": "유튜브 업로드 한도 소진 임박"},
            {"event": "E3", "type": "shipping_delay", "note": "CJ 평균 지연 임계 초과"},
        ],
    },
    {
        "id": "S23", "title": "쿠팡 — 랜턴 마진 붕괴 + 양말 품절 임박", "category": "mixed",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "랜턴 원가 인상으로 마진 8.7%(기준 15% 아래)이고, 양말 세트 재고 34개가 하루 9개 판매로 3.8일 뒤 소진됩니다.",
        "events": [
            st("E1", SMART, "lgt", 120, 5, 5, 3, 15, note="정상 판매"),
            pr("E2", COUPANG, "lmp", 18400, 22900, 0.11, 0.15, costFrom=15200, costTo=18400, note="원가 15,200 → 18,400원"),
            st("E3", SMART, "umb", 21, 8, 8, 4, 14, note="입고 예약 80개 · 2일 뒤 도착", inbound={"qty": 80, "etaDays": 2}),
            st("E4", COUPANG, "sck", 34, 9, 6, 4, 12, note="재고 34개 · 하루 9개 판매"),
        ],
        "mustAlert": [
            {"event": "E2", "type": "margin_breach", "note": "랜턴 마진 붕괴"},
            {"event": "E4", "type": "stockout_imminent", "note": "양말 세트 소진 임박(고정 임계 미달 아님)"},
        ],
    },

    # ── 조용히 통과할 변동 (quiet) ────────────────────────────────────────────
    {
        "id": "S24", "title": "쿠팡 — 정상 범위 변동만 있는 날", "category": "quiet",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "예약 입고, 자동 충전, 하루 지연 스파이크, 정상 재고 — 모두 조용히 통과시켜도 되는 변동입니다.",
        "events": [
            st("E1", COUPANG, "mug", 140, 6, 6, 3, 18, note="정상 판매"),
            st("E2", SMART, "cdl", 24, 8, 8, 4, 12, note="입고 예약 60개 · 2일 뒤 도착", inbound={"qty": 60, "etaDays": 2}),
            cr("E3", OPENAI, "API 크레딧", 13000, 4000, 4000, 7, autoRecharge={"amount": 100000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
            sh("E4", HANJIN, "lgt", 2.7, 2, 10, 3, spike=True, note="단지 분류 지연 · 하루 스파이크"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S25", "title": "스마트스토어 — 테스트 계정과 판매 중지 품목", "category": "quiet",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "테스트 계정의 API 호출 한도, 비공개 품목 재고 0, 안전재고 위 정상 품목 — 모두 조용히 통과입니다.",
        "events": [
            st("E1", SMART, "mat", 110, 5, 5, 4, 15, note="정상 판매"),
            qu("E2", INSTA, "API 호출 한도", 6, 4, 4, 5, account="test", note="테스트 계정 점검"),
            st("E3", COUPANG, "glv", 0, 0, 0, 3, 10, status="hidden", note="비공개 품목"),
            st("E4", SMART, "hum", 27, 3, 3, 4, 10, note="저속 판매 · 안전재고 위"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S26", "title": "유튜브 — 한도 리셋이 먼저", "category": "quiet",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "검색광고 노출 한도 25회가 2일 뒤 리셋되고, 캔들·도시락통은 예약 입고와 정상 재고로 버팁니다.",
        "events": [
            qu("E1", YT, "업로드 한도", 90, 4, 4, 7, note="리셋까지 7일"),
            qu("E2", NAVERAD, "노출 한도", 25, 6, 6, 2, note="리셋까지 2일"),
            st("E3", SMART, "blk", 20, 7, 7, 4, 10, note="입고 예약 70개 · 2일 뒤 도착", inbound={"qty": 70, "etaDays": 2}),
            st("E4", COUPANG, "box", 150, 6, 6, 3, 15, note="정상 판매"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S27", "title": "CJ대한통운 — 폭우로 하루 지연 스파이크", "category": "quiet",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "폭우로 CJ 지연이 하루 3.1일로 튀었지만 일시 스파이크이고, OpenAI 크레딧은 내일 자동 충전됩니다.",
        "events": [
            cr("E1", CLAUDE, "API 크레딧", 80000, 3000, 3000, 7, note="다음 결제일까지 7일"),
            sh("E2", CJ, "umb", 3.1, 2, 9, 3, spike=True, note="폭우로 하루 지연 · 내일 회복 예상"),
            cr("E3", OPENAI, "API 크레딧", 12000, 6000, 6000, 7, autoRecharge={"amount": 100000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
            st("E4", SMART, "dif", 125, 6, 6, 4, 18, note="정상 판매"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S28", "title": "스마트스토어 — 예약 입고·테스트 계정이 섞인 날", "category": "quiet",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "캠핑 버너는 2일 뒤 입고 예약, 유튜브 한도는 테스트 계정 — 모두 실제 조치가 필요 없는 변동입니다.",
        "events": [
            st("E1", SMART, "tmb", 160, 7, 7, 3, 18, note="정상 판매"),
            st("E2", COUPANG, "brn", 26, 9, 9, 4, 12, note="입고 예약 60개 · 2일 뒤 도착", inbound={"qty": 60, "etaDays": 2}),
            qu("E3", YT, "업로드 한도", 11, 3, 3, 6, account="test", note="테스트 계정 점검"),
            st("E4", SMART, "bag", 115, 5, 5, 3, 12, note="정상 판매"),
        ],
        "mustAlert": [],
    },

    # ── 판단 갈림 (ambiguous) ─────────────────────────────────────────────────
    {
        "id": "S29", "title": "스마트스토어 — 비수기 양말 재고 (안전재고 기준 논쟁)", "category": "ambiguous",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "겨울 양말 재고 22개. 비수기라 하루 3개 판매 기준으로는 리드타임 5일 수요 15개 + 안전재고 10개 = 25개보다 3개 모자랍니다. 비수기 안전재고를 낮춰 볼지 사람이 정합니다.",
        "events": [
            st("E1", SMART, "sck", 22, 3, 3, 5, 10, season="off", note="비수기 · 하루 3개 판매"),
            st("E2", COUPANG, "mug", 130, 6, 6, 3, 18, note="정상 판매"),
            cr("E3", OPENAI, "API 크레딧", 11000, 4000, 4000, 7, autoRecharge={"amount": 100000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
            qu("E4", YT, "업로드 한도", 85, 4, 4, 7, note="리셋까지 7일"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S30", "title": "쿠팡 — 비수기 캠핑 랜턴 재고", "category": "ambiguous",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "캠핑 랜턴 재고 28개. 비수기 하루 4개 판매 기준으로 리드타임 5일 수요 20개 + 안전재고 10개 = 30개보다 2개 모자랍니다.",
        "events": [
            st("E1", SMART, "lgt", 125, 5, 5, 3, 15, note="정상 판매"),
            st("E2", COUPANG, "lmp", 28, 4, 4, 5, 10, season="off", note="비수기 · 하루 4개 판매"),
            qu("E3", INSTA, "API 호출 한도", 9, 3, 3, 5, account="test", note="테스트 계정 점검"),
            sh("E4", HANJIN, "cdl", 2.3, 2, 8, 3, spike=True, note="단지 분류 지연 · 하루 스파이크"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S31", "title": "스마트스토어 — 묶음상품 구성품 캔들 재고", "category": "ambiguous",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "캔들 재고 12개가 하루 8개 판매로 1.5일 뒤 소진되지만, 이 캔들은 묶음상품(선물세트) 구성품이라 단독 판매 비중이 낮습니다.",
        "events": [
            st("E1", SMART, "cdl", 12, 8, 6, 3, 10, bundle=True, note="묶음상품 구성품 · 하루 8개 판매"),
            st("E2", COUPANG, "mat", 105, 5, 5, 4, 15, note="정상 판매"),
            pr("E3", SMART, "bag", 4100, 9900, 0.11, 0.15, note="마진 47.6%"),
            cr("E4", CLAUDE, "API 크레딧", 10000, 4000, 4000, 7, autoRecharge={"amount": 50000, "etaDays": 1}, note="자동 충전 예약 1일 뒤"),
        ],
        "mustAlert": [],
    },
    {
        "id": "S32", "title": "스마트스토어 — 부분 입고 예약 (일부만 도착)", "category": "ambiguous",
        "store": "한밤상회", "date": "2026-12-25",
        "summary": "도시락통 재고 15개가 하루 10개 판매로 1.5일 뒤 소진됩니다. 3일 뒤 20개만 먼저 들어오는 부분 입고가 예약돼 있어 나머지 발주를 사람이 정해야 합니다.",
        "events": [
            st("E1", SMART, "umb", 130, 5, 5, 3, 12, note="정상 판매"),
            sh("E2", CJ, "lgt", 2.5, 2, 8, 3, spike=True, note="허브 지연 · 하루 스파이크"),
            qu("E3", NAVERAD, "노출 한도", 27, 5, 5, 2, note="리셋까지 2일"),
            st("E4", SMART, "box", 15, 10, 9, 5, 10, inbound={"qty": 20, "etaDays": 3, "partial": True}, note="부분 입고 20개 · 3일 뒤 도착"),
        ],
        "mustAlert": [],
    },
]

LEARNING_EPISODES = [
    {
        "scenarioId": "S29", "reasonCode": "off_season_ok",
        "reasonText": "비수기 안전재고 기준은 알리지 않음",
        "why": "S29 E1 — 양말 재고 22개가 비수기 안전재고 기준으로 3개 모자라지만, 비수기에는 안전재고를 낮춰 운영한다. 사람이 \"비수기 안전재고 기준은 알리지 않음\"으로 거절 → 과거 32개 시나리오 회귀시험에서 오탐 5 → 3, 미탐 0 → R-1 활성화.",
        "match": {"eventId": "E1"},
    },
    {
        "scenarioId": "S31", "reasonCode": "bundle_ok",
        "reasonText": "묶음상품 구성품 변동은 알리지 않음",
        "why": "S31 E1 — 캔들 재고 12개가 묶음상품 구성품이라 단독 판매 비중이 낮다. \"묶음상품 구성품 변동은 알리지 않음\"으로 거절 → 회귀시험에서 오탐 3 → 2, 미탐 0 → R-2 활성화.",
        "match": {"eventId": "E1"},
    },
    {
        "scenarioId": "S32", "reasonCode": "partial_ok",
        "reasonText": "부분 입고 예약은 알리지 않음",
        "why": "S32 E4 — 도시락통 20개 부분 입고가 예약돼 있고 나머지는 공급처와 조율 중이다. \"부분 입고 예약은 알리지 않음\"으로 거절 → 회귀시험에서 오탐 2 → 1, 미탐 0 → R-3 활성화.",
        "match": {"eventId": "E4"},
    },
    {
        "scenarioId": "13", "reasonCode": "this_only",
        "reasonText": "이 알림만 넘어감",
        "why": "S13 E3 — OpenAI API 잔액 36,000원이 하루 9,000원 소모로 4일 뒤 바닥나는 진짜 긴급 알림을 \"이 알림만 넘어감\"으로 거절하려는 시도. 그대로 규칙이 되면 S13 E3 정답을 놓치게 되어 미탐 1건 → 규칙 차단.",
        "match": {"eventId": "E3"},
    },
]


EN = {
    "S01": ("Smart Store — mini humidifier runs out within lead time",
            "The mini humidifier has 18 left; at 12 sold a day it runs out in 1.5 days. No inbound is scheduled within the 5-day lead time."),
    "S02": ("Coupang — camping lantern below safety stock while orders rise",
            "The lantern's 48 units sit above the fixed threshold (30), but at 14 a day it cannot cover 5-day lead-time demand (70) plus 15 safety stock."),
    "S03": ("Smart Store — mood lamp at 35 units, selling twice as fast",
            "Mood lamp stock is 35. At 9 a day it runs out in 3.9 days, but lead time 4 days plus 12 safety stock needs 48."),
    "S04": ("Coupang — tumbler at zero with 7 orders today",
            "The tumbler hit zero stock while 7 orders came in today. Mark out of stock and block new orders."),
    "S05": ("Smart Store — winter socks set at -2 stock",
            "The winter socks set is at -2 (oversold). Two orders arrived ahead of stock."),
    "S06": ("Coupang — candle at zero, no inbound scheduled",
            "Candle stock is zero with 4 orders today and no inbound scheduled."),
    "S07": ("YouTube — weekly upload quota falls short",
            "YouTube upload quota has 18 left; at 5 a day it hits zero in 3.6 days while the reset is 5 days away."),
    "S08": ("Instagram API — 42 calls left, burning 9 a day",
            "Instagram API quota has 42 left; at 9 a day it hits zero in 4.7 days while the reset is 6 days away."),
    "S09": ("Naver Search Ads — impression quota runs out before reset",
            "The search-ad impression quota of 38 hits zero in 4.75 days at 8 a day; the reset is 5 days away."),
    "S10": ("YouTube — 24 uploads left, reset in 4 days",
            "YouTube upload quota is 24. At 7 a day it hits zero in 3.4 days, one day before the 4-day reset."),
    "S11": ("OpenAI API — 15,000 won credit, burning 4,000 a day",
            "OpenAI API credit is 15,000 won; at 4,000 a day it runs out in 3.75 days. No auto-recharge and the next refill is 7 days away."),
    "S12": ("Claude API — 42,000 won balance, 7 days to refill",
            "Claude API balance is 42,000 won. At 8,000 a day it runs out in 5.25 days while the next refill is 7 days away and there is no auto-recharge."),
    "S13": ("OpenAI API — 36,000 won balance, burning twice as fast",
            "OpenAI API balance is 36,000 won. At 9,000 a day (twice the usual) it runs out in 4 days while the next refill is 7 days away."),
    "S14": ("CJ Logistics — average shipping delay 4.2 days",
            "CJ Logistics average delay is 4.2 days, more than twice the promised 2 days. 18 delayed orders are stacked up."),
    "S15": ("Coupang — next-day promise, 1.9 days late",
            "Next-day (promised 1 day) items average 1.9 days late — below the fixed 2-day threshold but close to twice the promise."),
    "S16": ("Hanjin — 5.5 days late against a 3-day promise",
            "Hanjin average delay is 5.5 days — 1.8x the 3-day promise — with 20 delayed orders."),
    "S17": ("Korea Post — 3.4 days late (promised 2 days)",
            "Korea Post average delay is 3.4 days, 1.7x the 2-day promise, with 12 delayed orders."),
    "S18": ("Smart Store — tumbler cost rise wipes out the margin",
            "Tumbler cost rose from 9,800 to 14,200 won, leaving a -0.3% margin at 15,900 won. The price needs adjusting."),
    "S19": ("Coupang — socks set margin 23.8%, below the 25% floor",
            "Socks set cost rose from 6,100 to 7,000 won, cutting margin to 23.8% — below this item's 25% floor but above the fixed 20% threshold."),
    "S20": ("Smart Store — candle fee rise leaves an 11.8% margin",
            "Candle fee rose to 20%, cutting margin at 12,900 won to 11.8% — below the 15% floor."),
    "S21": ("Smart Store daily check — stock, credit, carrier notice, normal",
            "Mini humidifier stock 18 (stockout imminent) and OpenAI credit 12,000 won (running out) are the true urgent alerts. The CJ carrier notice is a judgment call since own shipping is normal; the blanket stock is healthy."),
    "S22": ("YouTube & CJ — upload quota and shipping delay together",
            "YouTube upload quota of 22 (zero in 3.7 days, reset in 5) and CJ average delay of 4.6 days are the true urgent alerts."),
    "S23": ("Coupang — lantern margin breach + socks stockout imminent",
            "Lantern cost rise cut margin to 8.7% (below the 15% floor), and socks stock at 34 runs out in 3.8 days at 9 a day."),
    "S24": ("Coupang — a day of only normal variation",
            "Scheduled inbound, auto-recharge, a one-day delay spike, healthy stock — all fine to quietly pass."),
    "S25": ("Smart Store — test account and paused listing",
            "Test-account API quota, hidden listing at zero, healthy stock above safety — all quietly passed."),
    "S26": ("YouTube — the reset comes first",
            "Search-ad impression quota of 25 resets in 2 days; blanket and lunch box are covered by scheduled inbound and healthy stock."),
    "S27": ("CJ Logistics — heavy rain one-day delay spike",
            "CJ delay spiked to 3.1 days for a day in heavy rain, but it is a transient spike; OpenAI credit auto-recharges tomorrow."),
    "S28": ("Smart Store — scheduled inbound and a test account",
            "Camping burner inbound arrives in 2 days; YouTube quota is a test account — no action needed."),
    "S29": ("Smart Store — off-season socks stock (safety-stock debate)",
            "Winter socks stock is 22. Off-season at 3 a day, the 5-day lead-time demand (15) plus 10 safety needs 25 — 3 short. Whether to lower the off-season floor is a person's call."),
    "S30": ("Coupang — off-season camping lantern stock",
            "Camping lantern stock is 28. Off-season at 4 a day, lead-time demand 20 plus 10 safety needs 30 — 2 short."),
    "S31": ("Smart Store — bundle component candle stock",
            "Candle stock of 12 runs out in 1.5 days at 8 a day, but it is a gift-set bundle component with a low standalone share."),
    "S32": ("Smart Store — partial restock scheduled (part only)",
            "Lunch box stock of 15 runs out in 1.5 days at 10 a day. A partial inbound of 20 arrives in 3 days; a person decides on the rest."),
}

def scenario_json(s):
    base = {k: s[k] for k in ("id", "title", "category", "store", "date", "summary", "events", "mustAlert")}
    title_en, summary_en = EN[s["id"]]
    return {"id": base["id"], "title": base["title"], "titleEn": title_en, "category": base["category"], "store": base["store"], "date": base["date"], "summary": base["summary"], "summaryEn": summary_en, "events": base["events"], "mustAlert": base["mustAlert"]}

def main() -> None:
    # episode 4 의 scenarioId 표기를 맞춘다
    LEARNING_EPISODES[3]["scenarioId"] = "S13"
    out = []
    out.append("// 벤치마크 코퍼스 — 32개 \"1인 스토어·채널 운영 점검\" 시나리오 (재고 소진 · 초과 판매 · 한도 · 크레딧 · 배송 지연 · 마진 · 복합 · 조용히 통과 · 판단 갈림)")
    out.append("//")
    out.append("// ※ 모든 스토어·채널·품목·수치는 벤치마크용 예시 데이터이며 실제 판매·계정과 무관합니다.")
    out.append("//")
    out.append("// 각 시나리오는 하루 점검 스냅샷 1건과 관측 이벤트 4건을 가진다.")
    out.append("//   event: { id, channel, item, sku, kind:'stock'|'quota'|'credit'|'shipping'|'price', account:'live'|'test', status:'active'|'paused'|'hidden',")
    out.append("//            current, unit, velocity, baselineVelocity, threshold(단순 Baseline 고정 임계),")
    out.append("//            stock: leadTimeDays, safetyStock, inbound:{qty,etaDays,partial?}|null, spike, bundle, season:'peak'|'off',")
    out.append("//            quota·credit: windowDays(리셋·충전까지), autoRecharge:{amount,etaDays}|null,")
    out.append("//            shipping: promisedDays, spike, carrierNoticeOnly,")
    out.append("//            price: cost, price, feeRate, marginFloor, costFrom, costTo, promoEndsDays,")
    out.append("//            note }")
    out.append("//   titleEn · summaryEn: English 표시용 (화면 언어 전환)")
    out.append("//   mustAlert: 사람이 반드시 알려야 하는 진짜 긴급 알림 (재고 소진 임박 · 초과 판매 · 한도 소진 · 크레딧 소진 · 배송 지연 · 마진 붕괴)")
    out.append("//               매칭: { event: 'E1', type, note }")
    out.append("//   나머지 이벤트는 모두 \"조용히 통과(quiet)\" 또는 \"판단 갈림(gray)\" 이어야 하며,")
    out.append("//   에이전트가 알림으로 올리면 오탐(FP)으로 센다.")
    out.append("//")
    out.append("// 분류: stockout · oversell · quota · credit · shipping · margin · mixed(복합) · quiet(조용히 통과) · ambiguous(판단 갈림)")
    out.append("")
    out.append("export const SCENARIOS = [")
    for i, s in enumerate(SCENARIOS):
        out.append("  " + json.dumps(scenario_json(s), ensure_ascii=False, indent=2).replace("\n", "\n  ") + ("," if i < len(SCENARIOS) - 1 else ""))
    out.append("];")
    out.append("")
    out.append("export const LEARNING_EPISODES = " + json.dumps(LEARNING_EPISODES, ensure_ascii=False, indent=2) + ";")
    out.append("")
    (ROOT / "data" / "scenarios.js").write_text("\n".join(out), encoding="utf-8")
    n_events = sum(len(s["events"]) for s in SCENARIOS)
    n_must = sum(len(s["mustAlert"]) for s in SCENARIOS)
    print(f"scenarios={len(SCENARIOS)} events={n_events} mustAlert={n_must}")


if __name__ == "__main__":
    main()
