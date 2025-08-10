import React from "react";

// 數字格式化輔助函數
const formatNumber = (num) => {
  if (num === null || num === undefined) return "N/A";
  if (Math.abs(num) >= 1e12) {
    return (num / 1e12).toFixed(2) + "T";
  }
  if (Math.abs(num) >= 1e9) {
    return (num / 1e9).toFixed(2) + "B";
  }
  if (Math.abs(num) >= 1e6) {
    return (num / 1e6).toFixed(2) + "M";
  }
  return num.toLocaleString();
};

// 百分比格式化輔助函數
const formatPercent = (num) => {
  if (num === null || num === undefined) return "N/A";
  return (num * 100).toFixed(2) + "%";
};

const StockCard = ({ data }) => {
  return (
    <div className="bg-white shadow-lg rounded-lg p-6 my-4 border border-slate-200">
      <h3 className="text-2xl font-bold text-slate-800 mb-4">{data.ticker}</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">ROIC</p>
          <p className="text-2xl font-semibold text-green-600">
            {formatPercent(data.roic)}
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">WACC</p>
          <p className="text-2xl font-semibold text-red-600">
            {formatPercent(data.wacc)}
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">ROIC vs WACC</p>
          <p className="text-2xl font-semibold text-blue-600">
            {formatPercent(data.roic - data.wacc)}
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">Invested Capital</p>
          <p className="text-lg font-semibold text-slate-700">
            ${formatNumber(data.investedCapital)}
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="text-lg font-semibold text-slate-700">
            ${formatNumber(data.revenue)}
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">Gross Margin</p>
          <p className="text-lg font-semibold text-slate-700">
            {formatPercent(data.grossMargin)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StockCard;
