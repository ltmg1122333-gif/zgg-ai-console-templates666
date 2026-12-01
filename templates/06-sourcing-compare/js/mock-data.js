// 本地演示数据。字段单位见 README 和对应规格。
window.SOURCING_MOCK = {
  "product": "折叠台灯 LM-FD",
  "weights": {
    "price": 30,
    "lead": 25,
    "qc": 30,
    "terms": 15
  },
  "metrics": [
    {
      "key": "price",
      "label": "单价",
      "better": "low"
    },
    {
      "key": "moq",
      "label": "起订量",
      "better": "low"
    },
    {
      "key": "lead",
      "label": "交期",
      "better": "low"
    },
    {
      "key": "qc",
      "label": "质检合格率",
      "better": "high"
    },
    {
      "key": "terms",
      "label": "账期",
      "better": "high"
    }
  ],
  "suppliers": [
    {
      "id": "a",
      "name": "甲工厂",
      "price": 18.6,
      "moq": 500,
      "lead": 15,
      "qc": 96,
      "terms": 0
    },
    {
      "id": "b",
      "name": "乙工厂",
      "price": 19.2,
      "moq": 300,
      "lead": 7,
      "qc": 99,
      "terms": 30
    },
    {
      "id": "c",
      "name": "丙贸易",
      "price": 17.9,
      "moq": 1000,
      "lead": 20,
      "qc": 93,
      "terms": 0
    },
    {
      "id": "d",
      "name": "丁工厂",
      "price": 20.1,
      "moq": 200,
      "lead": 10,
      "qc": 98,
      "terms": 15
    }
  ]
};
