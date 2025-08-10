import { NextResponse } from "next/server";
import axios from "axios";

// 取得 Finnhub API 金鑰
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const finnhubClient = axios.create({
  baseURL: "https://finnhub.io/api/v1",
  params: {
    token: FINNHUB_API_KEY,
  },
});

// 輔助函數：從財務報表中找到最新的有效值
const getLatestFinancialValue = (statement, field) => {
  const data = statement.find((item) => item.concept === field);
  return data ? data.value : 0;
};

export async function POST(request) {
  try {
    let { ticker } = await request.json();
    ticker = ticker.toUpperCase();
    console.log("接收到股票代號:", ticker);

    if (!FINNHUB_API_KEY) {
      throw new Error("Finnhub API key not configured");
    }

    console.log("正在從 Finnhub 抓取資料:", ticker);

    // 平行發送所有 API 請求
    const [financialsResponse, metricsResponse] = await Promise.all([
      // 取得財務報表 (資產負債表、損益表)
      finnhubClient.get("/stock/financials-reported", {
        params: { symbol: ticker, freq: "annual" },
      }),
      // 取得 WACC 等關鍵指標
      finnhubClient.get("/stock/metric", {
        params: { symbol: ticker, metric: "all" },
      }),
    ]);

    const financials = financialsResponse.data.data;
    const metrics = metricsResponse.data.metric;

    if (!financials || financials.length === 0) {
      throw new Error("無法取得財務報表資料");
    }

    // --- 從損益表 (ic) 中提取資料 ---
    const incomeStatement = financials.find((f) => f.statement === "ic").report;
    const revenue = getLatestFinancialValue(incomeStatement, "Revenues");
    const grossProfit = getLatestFinancialValue(incomeStatement, "GrossProfit");
    const operatingIncome = getLatestFinancialValue(incomeStatement, "OperatingIncomeLoss");
    const incomeTaxExpense = getLatestFinancialValue(incomeStatement, "IncomeTaxExpenseBenefit");
    const incomeBeforeTax = getLatestFinancialValue(incomeStatement, "IncomeBeforeTax");

    // --- 從資產負債表 (bs) 中提取資料 ---
    const balanceSheet = financials.find((f) => f.statement === "bs").report;
    const longTermDebt = getLatestFinancialValue(balanceSheet, "LongTermDebtNoncurrent");
    const shortTermDebt = getLatestFinancialValue(balanceSheet, "ShortTermBorrowings");
    const totalDebt = longTermDebt + shortTermDebt;
    const shareholderEquity = getLatestFinancialValue(balanceSheet, "StockholdersEquity");
    const cashAndEquivalents = getLatestFinancialValue(balanceSheet, "CashAndCashEquivalentsAtCarryingValue");

    // --- 開始計算 ---

    // 毛利率
    const grossMargin = revenue ? (grossProfit / revenue) : 0;

    // 投入資本 (Invested Capital)
    const investedCapital = totalDebt + shareholderEquity - cashAndEquivalents;

    // 稅後淨營業利潤 (NOPAT)
    const effectiveTaxRate = incomeBeforeTax ? (incomeTaxExpense / incomeBeforeTax) : 0.21; // 若無法計算則預設 21%
    const nopat = operatingIncome * (1 - effectiveTaxRate);

    // 投入資本回報率 (ROIC)
    const roic = investedCapital ? (nopat / investedCapital) : 0;

    // 加權平均資本成本 (WACC) - 直接從 Finnhub metrics 取得
    const wacc = metrics.waccAnnual || 0;

    const result = {
      ticker,
      revenue,
      grossMargin,
      investedCapital,
      roic,
      wacc,
    };

    console.log("計算結果:", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("API 錯誤:", error.message);
    // 如果是 axios 的錯誤，顯示更詳細的資訊
    if (error.response) {
      console.error(error.response.data);
      console.error(error.response.status);
    }
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
