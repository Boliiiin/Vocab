"use client";

import { useState } from "react";
import axios from "axios";
import { faChartLine } from "@fortawesome/free-solid-svg-icons";
import CurrentFileIndicator from "@/components/CurrentFileIndicator";
import PageHeader from "@/components/PageHeader";
import GeneratorButton from "@/components/GenerateButton";
import StockCard from "@/components/StockCard";
import VocabGenResultPlaceholder from "@/components/VocabGenResultPlaceholder";

export default function StockPage() {
  const [ticker, setTicker] = useState("");
  const [stockList, setStockList] = useState([]);
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState(null);

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsWaiting(true);
    setError(null);
    try {
      const response = await axios.post("/api/stock-data", { ticker });
      setStockList((prevList) => [response.data, ...prevList]);
      setTicker("");
    } catch (err) {
      setError("無法取得該股票資料，請確認股票代號是否正確。");
      console.error(err);
    } finally {
      setIsWaiting(false);
    }
  };

  return (
    <>
      <CurrentFileIndicator filePath="/app/stock/page.js" />
      <PageHeader title="Stock Monitor" icon={faChartLine} />
      <section>
        <div className="container mx-auto">
          <form onSubmit={submitHandler}>
            <div className="flex">
              <div className="w-4/5 px-2">
                <input
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  type="text"
                  className="border-2 focus:border-pink-500 w-full block p-3 rounded-lg"
                  placeholder="請輸入美股代號 (e.g., AAPL, TSLA, MSFT)"
                  required
                />
              </div>
              <div className="w-1/5 px-2">
                <GeneratorButton isWaiting={isWaiting}/>
              </div>
            </div>
          </form>
          {error && <p className="text-red-500 text-center mt-4">{error}</p>}
        </div>
      </section>
      <section>
        <div className="container mx-auto">
          {isWaiting && <VocabGenResultPlaceholder />}
          {stockList.map((stock, index) => (
            <StockCard key={index} data={stock} />
          ))}
        </div>
      </section>
    </>
  );
}
