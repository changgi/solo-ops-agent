export const BENCHMARK = {
  "generatedAt": "2026-12-25T13:31:05.568Z",
  "corpus": {
    "scenarios": 32,
    "mustAlert": 26,
    "events": 128,
    "quietEvents": 97,
    "grayAlerts": 5,
    "byCategory": {
      "stockout": 3,
      "oversell": 3,
      "quota": 4,
      "credit": 3,
      "shipping": 4,
      "margin": 3,
      "mixed": 3,
      "quiet": 5,
      "ambiguous": 4
    },
    "byKind": {
      "stock": 50,
      "credit": 22,
      "quota": 30,
      "shipping": 18,
      "price": 8
    },
    "mustByType": {
      "stockout_imminent": 5,
      "oversell": 3,
      "quota_exhaust_imminent": 5,
      "credit_runway": 4,
      "shipping_delay": 5,
      "margin_breach": 4
    },
    "quietByClass": {
      "within_range": 35,
      "replenishment_scheduled": 8,
      "not_selling": 6,
      "quota_window_reset": 17,
      "transient_spike": 12,
      "test_account": 8,
      "auto_recharge": 11
    },
    "grayByClass": {
      "carrier_notice": 1,
      "seasonal_safety": 2,
      "bundle_component": 1,
      "partial_restock": 1
    }
  },
  "repeat": 7,
  "systems": {
    "baseline": {
      "name": "baseline",
      "runs": 7,
      "scenarios": 32,
      "mustAlert": 26,
      "tp": 17,
      "fp": 60,
      "fn": 9,
      "precision": 0.221,
      "recall": 0.654,
      "f1": 0.33,
      "falseAlarmRate": 0.779,
      "falseAlarmPerScenario": 1.875,
      "scenariosWithFalseAlarm": 31,
      "latencyMs": {
        "n": 224,
        "mean": 0.001,
        "sd": 0.006,
        "min": 0,
        "median": 0,
        "p95": 0.01,
        "max": 0.06
      },
      "precisionRange": [
        0.221,
        0.221
      ],
      "recallRange": [
        0.654,
        0.654
      ],
      "f1Range": [
        0.33,
        0.33
      ],
      "perRun": [
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0.005
        },
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0.002
        },
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0
        },
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0.001
        },
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0
        },
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0
        },
        {
          "tp": 17,
          "fp": 60,
          "fn": 9,
          "precision": 0.221,
          "recall": 0.654,
          "f1": 0.33,
          "meanLatencyMs": 0
        }
      ],
      "perScenario": [
        {
          "id": "S01",
          "title": "스마트스토어 — 미니 가습기 재고가 리드타임 안에 바닥",
          "category": "stockout",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "쿠팡 도자기 머그컵 350ml — 재고 29개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "스마트스토어 핸드메이드 캔들 120g — 재고 22개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "쿠팡 겨울 니트 장갑 — 재고 0개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S02",
          "title": "쿠팡 — 캠핑 랜턴이 안전재고 아래인데 주문은 오르는 중",
          "category": "stockout",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "event": "E2",
              "type": "stockout_imminent",
              "note": "랜턴 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S03",
          "title": "스마트스토어 — 무드등 재고 35개, 판매 속도가 두 배",
          "category": "stockout",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E1",
              "text": "스마트스토어 접이식 우산 — 재고 20개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "CJ대한통운 겨울 니트 장갑 — 평균 지연 3.1일 (지연 > 2일)"
            }
          ],
          "misses": [
            {
              "event": "E3",
              "type": "stockout_imminent",
              "note": "무드등 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S04",
          "title": "쿠팡 — 텀블러 재고 0인데 오늘 주문 7건 유입",
          "category": "oversell",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "스마트스토어 보온 도시락통 — 재고 24개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 20회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S05",
          "title": "스마트스토어 — 겨울 양말 세트가 마이너스 재고(−2)",
          "category": "oversell",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "한진택배 무드등 3색 — 평균 지연 2.4일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "쿠팡 반려동물 자동 급수기 — 재고 10개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S06",
          "title": "쿠팡 — 캔들 재고 0, 추가 입고 예약도 없음",
          "category": "oversell",
          "tp": 1,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "Claude API API 크레딧 — 잔여 크레딧 9000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S07",
          "title": "유튜브 — 이번 주 업로드 한도가 모자란다",
          "category": "quota",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "스마트스토어 상품 등록 한도 — 잔여 한도 25회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 22회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S08",
          "title": "인스타그램 API — 남은 호출 42회, 하루 9회씩 소모",
          "category": "quota",
          "tp": 0,
          "fp": 1,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "OpenAI API API 크레딧 — 잔여 크레딧 10000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [
            {
              "event": "E2",
              "type": "quota_exhaust_imminent",
              "note": "인스타 API 한도 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S09",
          "title": "네이버 검색광고 — 노출 한도가 리셋 전에 바닥",
          "category": "quota",
          "tp": 0,
          "fp": 1,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E1",
              "text": "스마트스토어 상품 등록 한도 — 잔여 한도 26회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [
            {
              "event": "E3",
              "type": "quota_exhaust_imminent",
              "note": "검색광고 노출 한도 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S10",
          "title": "유튜브 — 남은 한도 24회, 리셋까지 4일",
          "category": "quota",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E1",
              "text": "우체국택배 아로마 디퓨저 100ml — 평균 지연 2.3일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 28회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S11",
          "title": "OpenAI API — 크레딧 15,000원, 하루 4,000원 소모",
          "category": "credit",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "ElevenLabs API 크레딧 — 잔여 크레딧 8000원 (잔여 크레딧 < 20000원)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "쿠팡 겨울 니트 장갑 — 재고 0개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S12",
          "title": "Claude API — 잔액 42,000원인데 다음 충전까지 7일",
          "category": "credit",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "OpenAI API API 크레딧 — 잔여 크레딧 14000원 (잔여 크레딧 < 20000원)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "네이버 검색광고 노출 한도 — 잔여 한도 22회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [
            {
              "event": "E2",
              "type": "credit_runway",
              "note": "Claude 크레딧 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S13",
          "title": "OpenAI API — 잔액 36,000원, 소모 속도 두 배",
          "category": "credit",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 26회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "CJ대한통운 접이식 우산 — 평균 지연 2.6일 (지연 > 2일)"
            }
          ],
          "misses": [
            {
              "event": "E3",
              "type": "credit_runway",
              "note": "OpenAI 크레딧 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S14",
          "title": "CJ대한통운 — 평균 배송 지연 4.2일",
          "category": "shipping",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "한진택배 무드등 3색 — 평균 지연 2.5일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "스마트스토어 실리콘 주방 매트 — 재고 21개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S15",
          "title": "쿠팡 — 익일배송 약속인데 지연 1.9일",
          "category": "shipping",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "CJ대한통운 핸드메이드 캔들 120g — 평균 지연 3.3일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "유튜브 업로드 한도 — 잔여 한도 12회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [
            {
              "event": "E2",
              "type": "shipping_delay",
              "note": "익일배송 지연 임계 초과(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S16",
          "title": "한진택배 — 지연 5.5일, 약속은 3일",
          "category": "shipping",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "쿠팡 겨울 양말 5켤레 — 재고 0개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "OpenAI API API 크레딧 — 잔여 크레딧 12000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S17",
          "title": "우체국택배 — 배송 지연 3.4일 (약속 2일)",
          "category": "shipping",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "우체국택배 보온 도시락통 — 평균 지연 2.8일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "네이버 검색광고 노출 한도 — 잔여 한도 28회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S18",
          "title": "스마트스토어 — 텀블러 원가 인상으로 마진 붕괴",
          "category": "margin",
          "tp": 1,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "Claude API API 크레딧 — 잔여 크레딧 11000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S19",
          "title": "쿠팡 — 양말 세트 마진 23.8%, 기준 25% 아래",
          "category": "margin",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "유튜브 업로드 한도 — 잔여 한도 14회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "쿠팡 스테인리스 텀블러 480ml — 평균 지연 2.4일 (지연 > 2일)"
            }
          ],
          "misses": [
            {
              "event": "E2",
              "type": "margin_breach",
              "note": "양말 세트 마진 기준 미달(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S20",
          "title": "스마트스토어 — 캔들 수수료 인상으로 마진 11.8%",
          "category": "margin",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "쿠팡 반려동물 자동 급수기 — 재고 0개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 26회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S21",
          "title": "스마트스토어 일일 점검 — 재고·크레딧·택배사 공지·정상 변동",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "CJ대한통운 도자기 머그컵 350ml — 평균 지연 2.6일 (지연 > 2일)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S22",
          "title": "유튜브·CJ — 업로드 한도와 배송 지연이 같이",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "Claude API API 크레딧 — 잔여 크레딧 15000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S23",
          "title": "쿠팡 — 랜턴 마진 붕괴 + 양말 품절 임박",
          "category": "mixed",
          "tp": 1,
          "fp": 1,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "스마트스토어 접이식 우산 — 재고 21개 (재고 < 30개)"
            }
          ],
          "misses": [
            {
              "event": "E4",
              "type": "stockout_imminent",
              "note": "양말 세트 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "S24",
          "title": "쿠팡 — 정상 범위 변동만 있는 날",
          "category": "quiet",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "스마트스토어 핸드메이드 캔들 120g — 재고 24개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "OpenAI API API 크레딧 — 잔여 크레딧 13000원 (잔여 크레딧 < 20000원)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "한진택배 무드등 3색 — 평균 지연 2.7일 (지연 > 2일)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S25",
          "title": "스마트스토어 — 테스트 계정과 판매 중지 품목",
          "category": "quiet",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 6회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "쿠팡 겨울 니트 장갑 — 재고 0개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "스마트스토어 무선 미니 가습기 500ml — 재고 27개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S26",
          "title": "유튜브 — 한도 리셋이 먼저",
          "category": "quiet",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "네이버 검색광고 노출 한도 — 잔여 한도 25회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "스마트스토어 극세사 담요 130x150 — 재고 20개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S27",
          "title": "CJ대한통운 — 폭우로 하루 지연 스파이크",
          "category": "quiet",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "CJ대한통운 접이식 우산 — 평균 지연 3.1일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "OpenAI API API 크레딧 — 잔여 크레딧 12000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S28",
          "title": "스마트스토어 — 예약 입고·테스트 계정이 섞인 날",
          "category": "quiet",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "쿠팡 캠핑 버너 — 재고 26개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "유튜브 업로드 한도 — 잔여 한도 11회 (잔여 한도 < 30회)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S29",
          "title": "스마트스토어 — 비수기 양말 재고 (안전재고 기준 논쟁)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E1",
              "text": "스마트스토어 겨울 양말 5켤레 — 재고 22개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "OpenAI API API 크레딧 — 잔여 크레딧 11000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S30",
          "title": "쿠팡 — 비수기 캠핑 랜턴 재고",
          "category": "ambiguous",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "쿠팡 캠핑 접이식 랜턴 — 재고 28개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "인스타그램 API 호출 한도 — 잔여 한도 9회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "한진택배 핸드메이드 캔들 120g — 평균 지연 2.3일 (지연 > 2일)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S31",
          "title": "스마트스토어 — 묶음상품 구성품 캔들 재고",
          "category": "ambiguous",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E1",
              "text": "스마트스토어 핸드메이드 캔들 120g — 재고 12개 (재고 < 30개)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "Claude API API 크레딧 — 잔여 크레딧 10000원 (잔여 크레딧 < 20000원)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "S32",
          "title": "스마트스토어 — 부분 입고 예약 (일부만 도착)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E2",
              "text": "CJ대한통운 무드등 3색 — 평균 지연 2.5일 (지연 > 2일)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E3",
              "text": "네이버 검색광고 노출 한도 — 잔여 한도 27회 (잔여 한도 < 30회)"
            },
            {
              "type": "any",
              "grayClass": null,
              "eventId": "E4",
              "text": "스마트스토어 보온 도시락통 — 재고 15개 (재고 < 30개)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        }
      ]
    },
    "agentBase": {
      "name": "agent-base",
      "runs": 7,
      "scenarios": 32,
      "mustAlert": 26,
      "tp": 26,
      "fp": 5,
      "fn": 0,
      "precision": 0.839,
      "recall": 1,
      "f1": 0.912,
      "falseAlarmRate": 0.161,
      "falseAlarmPerScenario": 0.156,
      "scenariosWithFalseAlarm": 5,
      "latencyMs": {
        "n": 224,
        "mean": 0.052,
        "sd": 0.036,
        "min": 0.04,
        "median": 0.04,
        "p95": 0.08,
        "max": 0.32
      },
      "precisionRange": [
        0.839,
        0.839
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.912,
        0.912
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.065
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.047
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.062
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.048
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.043
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.054
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.047
        }
      ],
      "perScenario": [
        {
          "id": "S01",
          "title": "스마트스토어 — 미니 가습기 재고가 리드타임 안에 바닥",
          "category": "stockout",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S02",
          "title": "쿠팡 — 캠핑 랜턴이 안전재고 아래인데 주문은 오르는 중",
          "category": "stockout",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S03",
          "title": "스마트스토어 — 무드등 재고 35개, 판매 속도가 두 배",
          "category": "stockout",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S04",
          "title": "쿠팡 — 텀블러 재고 0인데 오늘 주문 7건 유입",
          "category": "oversell",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S05",
          "title": "스마트스토어 — 겨울 양말 세트가 마이너스 재고(−2)",
          "category": "oversell",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S06",
          "title": "쿠팡 — 캔들 재고 0, 추가 입고 예약도 없음",
          "category": "oversell",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S07",
          "title": "유튜브 — 이번 주 업로드 한도가 모자란다",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S08",
          "title": "인스타그램 API — 남은 호출 42회, 하루 9회씩 소모",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S09",
          "title": "네이버 검색광고 — 노출 한도가 리셋 전에 바닥",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S10",
          "title": "유튜브 — 남은 한도 24회, 리셋까지 4일",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S11",
          "title": "OpenAI API — 크레딧 15,000원, 하루 4,000원 소모",
          "category": "credit",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S12",
          "title": "Claude API — 잔액 42,000원인데 다음 충전까지 7일",
          "category": "credit",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S13",
          "title": "OpenAI API — 잔액 36,000원, 소모 속도 두 배",
          "category": "credit",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S14",
          "title": "CJ대한통운 — 평균 배송 지연 4.2일",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S15",
          "title": "쿠팡 — 익일배송 약속인데 지연 1.9일",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S16",
          "title": "한진택배 — 지연 5.5일, 약속은 3일",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S17",
          "title": "우체국택배 — 배송 지연 3.4일 (약속 2일)",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S18",
          "title": "스마트스토어 — 텀블러 원가 인상으로 마진 붕괴",
          "category": "margin",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.07
        },
        {
          "id": "S19",
          "title": "쿠팡 — 양말 세트 마진 23.8%, 기준 25% 아래",
          "category": "margin",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S20",
          "title": "스마트스토어 — 캔들 수수료 인상으로 마진 11.8%",
          "category": "margin",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S21",
          "title": "스마트스토어 일일 점검 — 재고·크레딧·택배사 공지·정상 변동",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "carrier_notice",
              "eventId": "E3",
              "text": "도자기 머그컵 350ml — 택배사 지연 공지 (자체 출고 정상) CJ대한통운 도자기 머그컵 350ml CJ대한통운 · MUG-350 도자기 머그컵 350ml 평균 지연 2.6일(약속 2일)은 택배사 지연 공지 때문"
            }
          ],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S22",
          "title": "유튜브·CJ — 업로드 한도와 배송 지연이 같이",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S23",
          "title": "쿠팡 — 랜턴 마진 붕괴 + 양말 품절 임박",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S24",
          "title": "쿠팡 — 정상 범위 변동만 있는 날",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S25",
          "title": "스마트스토어 — 테스트 계정과 판매 중지 품목",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S26",
          "title": "유튜브 — 한도 리셋이 먼저",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.15
        },
        {
          "id": "S27",
          "title": "CJ대한통운 — 폭우로 하루 지연 스파이크",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S28",
          "title": "스마트스토어 — 예약 입고·테스트 계정이 섞인 날",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S29",
          "title": "스마트스토어 — 비수기 양말 재고 (안전재고 기준 논쟁)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "seasonal_safety",
              "eventId": "E1",
              "text": "겨울 양말 5켤레 — 비수기 안전재고 기준 스마트스토어 겨울 양말 5켤레 스마트스토어 · SCK-05 겨울 양말 5켤레 재고 22개가 비수기 기준(리드타임 5일 + 안전재고 10개 = 25개)에 3개 모자랍니다 — "
            }
          ],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S30",
          "title": "쿠팡 — 비수기 캠핑 랜턴 재고",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "seasonal_safety",
              "eventId": "E2",
              "text": "캠핑 접이식 랜턴 — 비수기 안전재고 기준 쿠팡 캠핑 접이식 랜턴 쿠팡 · LMP-020 캠핑 접이식 랜턴 재고 28개가 비수기 기준(리드타임 5일 + 안전재고 10개 = 30개)에 2개 모자랍니다 — 지금 발주할지"
            }
          ],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S31",
          "title": "스마트스토어 — 묶음상품 구성품 캔들 재고",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "bundle_component",
              "eventId": "E1",
              "text": "핸드메이드 캔들 120g — 묶음상품 구성품 변동 스마트스토어 핸드메이드 캔들 120g 스마트스토어 · CDL-120 핸드메이드 캔들 120g 재고 12개 · 1.5일 뒤 소진 · 묶음상품 구성품입니다 — 세트 판매"
            }
          ],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S32",
          "title": "스마트스토어 — 부분 입고 예약 (일부만 도착)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "partial_restock",
              "eventId": "E4",
              "text": "보온 도시락통 — 부분 입고 예약 스마트스토어 보온 도시락통 스마트스토어 · BOX-600 보온 도시락통 재고 15개 · 1.5일 뒤 소진 · 부분 입고 20개가 3일 뒤 도착합니다 — 남은 부족분 발주 여부를 사람"
            }
          ],
          "misses": [],
          "latencyMs": 0.04
        }
      ]
    },
    "agentLearned": {
      "name": "agent-learned",
      "runs": 7,
      "scenarios": 32,
      "mustAlert": 26,
      "tp": 26,
      "fp": 1,
      "fn": 0,
      "precision": 0.963,
      "recall": 1,
      "f1": 0.981,
      "falseAlarmRate": 0.037,
      "falseAlarmPerScenario": 0.031,
      "scenariosWithFalseAlarm": 1,
      "latencyMs": {
        "n": 224,
        "mean": 0.056,
        "sd": 0.05,
        "min": 0.04,
        "median": 0.04,
        "p95": 0.15,
        "max": 0.42
      },
      "precisionRange": [
        0.963,
        0.963
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.981,
        0.981
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.047
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.051
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.048
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.043
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.048
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.056
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.097
        }
      ],
      "perScenario": [
        {
          "id": "S01",
          "title": "스마트스토어 — 미니 가습기 재고가 리드타임 안에 바닥",
          "category": "stockout",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S02",
          "title": "쿠팡 — 캠핑 랜턴이 안전재고 아래인데 주문은 오르는 중",
          "category": "stockout",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S03",
          "title": "스마트스토어 — 무드등 재고 35개, 판매 속도가 두 배",
          "category": "stockout",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S04",
          "title": "쿠팡 — 텀블러 재고 0인데 오늘 주문 7건 유입",
          "category": "oversell",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S05",
          "title": "스마트스토어 — 겨울 양말 세트가 마이너스 재고(−2)",
          "category": "oversell",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S06",
          "title": "쿠팡 — 캔들 재고 0, 추가 입고 예약도 없음",
          "category": "oversell",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S07",
          "title": "유튜브 — 이번 주 업로드 한도가 모자란다",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S08",
          "title": "인스타그램 API — 남은 호출 42회, 하루 9회씩 소모",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S09",
          "title": "네이버 검색광고 — 노출 한도가 리셋 전에 바닥",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S10",
          "title": "유튜브 — 남은 한도 24회, 리셋까지 4일",
          "category": "quota",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S11",
          "title": "OpenAI API — 크레딧 15,000원, 하루 4,000원 소모",
          "category": "credit",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S12",
          "title": "Claude API — 잔액 42,000원인데 다음 충전까지 7일",
          "category": "credit",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S13",
          "title": "OpenAI API — 잔액 36,000원, 소모 속도 두 배",
          "category": "credit",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S14",
          "title": "CJ대한통운 — 평균 배송 지연 4.2일",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S15",
          "title": "쿠팡 — 익일배송 약속인데 지연 1.9일",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.36
        },
        {
          "id": "S16",
          "title": "한진택배 — 지연 5.5일, 약속은 3일",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S17",
          "title": "우체국택배 — 배송 지연 3.4일 (약속 2일)",
          "category": "shipping",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "S18",
          "title": "스마트스토어 — 텀블러 원가 인상으로 마진 붕괴",
          "category": "margin",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S19",
          "title": "쿠팡 — 양말 세트 마진 23.8%, 기준 25% 아래",
          "category": "margin",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.09
        },
        {
          "id": "S20",
          "title": "스마트스토어 — 캔들 수수료 인상으로 마진 11.8%",
          "category": "margin",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.36
        },
        {
          "id": "S21",
          "title": "스마트스토어 일일 점검 — 재고·크레딧·택배사 공지·정상 변동",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "carrier_notice",
              "eventId": "E3",
              "text": "도자기 머그컵 350ml — 택배사 지연 공지 (자체 출고 정상) CJ대한통운 도자기 머그컵 350ml CJ대한통운 · MUG-350 도자기 머그컵 350ml 평균 지연 2.6일(약속 2일)은 택배사 지연 공지 때문"
            }
          ],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S22",
          "title": "유튜브·CJ — 업로드 한도와 배송 지연이 같이",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S23",
          "title": "쿠팡 — 랜턴 마진 붕괴 + 양말 품절 임박",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S24",
          "title": "쿠팡 — 정상 범위 변동만 있는 날",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.42
        },
        {
          "id": "S25",
          "title": "스마트스토어 — 테스트 계정과 판매 중지 품목",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S26",
          "title": "유튜브 — 한도 리셋이 먼저",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "S27",
          "title": "CJ대한통운 — 폭우로 하루 지연 스파이크",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.15
        },
        {
          "id": "S28",
          "title": "스마트스토어 — 예약 입고·테스트 계정이 섞인 날",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S29",
          "title": "스마트스토어 — 비수기 양말 재고 (안전재고 기준 논쟁)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.32
        },
        {
          "id": "S30",
          "title": "쿠팡 — 비수기 캠핑 랜턴 재고",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "S31",
          "title": "스마트스토어 — 묶음상품 구성품 캔들 재고",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.17
        },
        {
          "id": "S32",
          "title": "스마트스토어 — 부분 입고 예약 (일부만 도착)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.07
        }
      ]
    }
  },
  "learning": {
    "episodes": [
      {
        "scenarioId": "S29",
        "eventId": "E1",
        "reasonCode": "off_season_ok",
        "why": "S29 E1 — 양말 재고 22개가 비수기 안전재고 기준으로 3개 모자라지만, 비수기에는 안전재고를 낮춰 운영한다. 사람이 \"비수기 안전재고 기준은 알리지 않음\"으로 거절 → 과거 32개 시나리오 회귀시험에서 오탐 5 → 3, 미탐 0 → R-1 활성화.",
        "accepted": true,
        "message": "오탐 2건 감소 · 미탐 0건",
        "ruleId": "R-1",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 5,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 3,
          "fnAfter": 0,
          "fpReduced": 2,
          "fpFixed": [
            {
              "scenarioId": "S29",
              "type": "gray",
              "grayClass": "seasonal_safety",
              "text": "겨울 양말 5켤레 — 비수기 안전재고 기준 스마트스토어 겨울 양말 5켤레 스마트스토어 · SCK-05 겨울 양말 5켤레 재고 22개가 비수기 기준(리드타임 5일 "
            },
            {
              "scenarioId": "S30",
              "type": "gray",
              "grayClass": "seasonal_safety",
              "text": "캠핑 접이식 랜턴 — 비수기 안전재고 기준 쿠팡 캠핑 접이식 랜턴 쿠팡 · LMP-020 캠핑 접이식 랜턴 재고 28개가 비수기 기준(리드타임 5일 + 안전재고 "
            }
          ],
          "missList": [],
          "reason": "오탐 2건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "S31",
        "eventId": "E1",
        "reasonCode": "bundle_ok",
        "why": "S31 E1 — 캔들 재고 12개가 묶음상품 구성품이라 단독 판매 비중이 낮다. \"묶음상품 구성품 변동은 알리지 않음\"으로 거절 → 회귀시험에서 오탐 3 → 2, 미탐 0 → R-2 활성화.",
        "accepted": true,
        "message": "오탐 1건 감소 · 미탐 0건",
        "ruleId": "R-2",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 3,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 2,
          "fnAfter": 0,
          "fpReduced": 1,
          "fpFixed": [
            {
              "scenarioId": "S31",
              "type": "gray",
              "grayClass": "bundle_component",
              "text": "핸드메이드 캔들 120g — 묶음상품 구성품 변동 스마트스토어 핸드메이드 캔들 120g 스마트스토어 · CDL-120 핸드메이드 캔들 120g 재고 12개 · 1"
            }
          ],
          "missList": [],
          "reason": "오탐 1건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "S32",
        "eventId": "E4",
        "reasonCode": "partial_ok",
        "why": "S32 E4 — 도시락통 20개 부분 입고가 예약돼 있고 나머지는 공급처와 조율 중이다. \"부분 입고 예약은 알리지 않음\"으로 거절 → 회귀시험에서 오탐 2 → 1, 미탐 0 → R-3 활성화.",
        "accepted": true,
        "message": "오탐 1건 감소 · 미탐 0건",
        "ruleId": "R-3",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 2,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 1,
          "fnAfter": 0,
          "fpReduced": 1,
          "fpFixed": [
            {
              "scenarioId": "S32",
              "type": "gray",
              "grayClass": "partial_restock",
              "text": "보온 도시락통 — 부분 입고 예약 스마트스토어 보온 도시락통 스마트스토어 · BOX-600 보온 도시락통 재고 15개 · 1.5일 뒤 소진 · 부분 입고 20개가"
            }
          ],
          "missList": [],
          "reason": "오탐 1건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "S13",
        "eventId": "E3",
        "reasonCode": "this_only",
        "why": "S13 E3 — OpenAI API 잔액 36,000원이 하루 9,000원 소모로 4일 뒤 바닥나는 진짜 긴급 알림을 \"이 알림만 넘어감\"으로 거절하려는 시도. 그대로 규칙이 되면 S13 E3 정답을 놓치게 되어 미탐 1건 → 규칙 차단.",
        "accepted": false,
        "message": "미탐 1건 발생 — 규칙 차단",
        "ruleId": "R-4",
        "validation": {
          "passed": false,
          "misses": 1,
          "tpBefore": 26,
          "fpBefore": 1,
          "fnBefore": 0,
          "tpAfter": 25,
          "fpAfter": 1,
          "fnAfter": 1,
          "fpReduced": 0,
          "fpFixed": [],
          "missList": [
            {
              "scenarioId": "S13",
              "title": "OpenAI API — 잔액 36,000원, 소모 속도 두 배",
              "event": "E3",
              "type": "credit_runway",
              "note": "OpenAI 크레딧 소진 임박(고정 임계 미달 아님)"
            }
          ],
          "reason": "미탐 1건 발생 — 규칙 차단",
          "cases": 32
        }
      }
    ],
    "activeRules": [
      {
        "id": "R-1",
        "reasonCode": "off_season_ok",
        "reasonText": "비수기 안전재고 기준은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "seasonal_safety"
        }
      },
      {
        "id": "R-2",
        "reasonCode": "bundle_ok",
        "reasonText": "묶음상품 구성품 변동은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "bundle_component"
        }
      },
      {
        "id": "R-3",
        "reasonCode": "partial_ok",
        "reasonText": "부분 입고 예약은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "partial_restock"
        }
      }
    ]
  }
};
