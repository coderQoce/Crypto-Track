// src/pages/Dashboard.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Line, Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import { FaThumbtack, FaChartLine, FaNewspaper, FaExchangeAlt } from "react-icons/fa";
import { GiProfit } from "react-icons/gi";
import { BsGraphUp, BsGraphDown } from "react-icons/bs";

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user] = useState({ username: "JohnDoe", email: "johndoe@example.com" });

  // Watchlist
  const [watchlist, setWatchlist] = useState([
    { id: "bitcoin", name: "Bitcoin", symbol: "BTC", image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png", price: 0, change24h: 0 },
    { id: "ethereum", name: "Ethereum", symbol: "ETH", image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png", price: 0, change24h: 0 },
    { id: "bnb", name: "Binance Coin", symbol: "BNB", image: "https://assets.coingecko.com/coins/images/825/large/binance-coin-logo.png", price: 0, change24h: 0 },
    { id: "dogecoin", name: "Dogecoin", symbol: "DOGE", image: "https://assets.coingecko.com/coins/images/5/large/dogecoin.png", price: 0, change24h: 0 },
  ]);

  // Portfolio
  const [portfolio, setPortfolio] = useState([
    { id: "bitcoin", name: "Bitcoin", symbol: "BTC", image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png", quantity: 0.5, buyPrice: 38000 },
    { id: "ethereum", name: "Ethereum", symbol: "ETH", image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png", quantity: 5, buyPrice: 2500 },
  ]);

  const [portfolioValue, setPortfolioValue] = useState(0);
  const [totalInvestment, setTotalInvestment] = useState(0);
  const [portfolioChange, setPortfolioChange] = useState(0);

  // Alerts
  const [alerts, setAlerts] = useState([]);
  const [newAlertCoin, setNewAlertCoin] = useState("");
  const [newAlertPrice, setNewAlertPrice] = useState("");
  const [selectedCoin, setSelectedCoin] = useState(null);

  // UI state
  const [suggestions, setSuggestions] = useState([]);
  const [pinnedCoin, setPinnedCoin] = useState(null);
  const [news, setNews] = useState([]);
  const [comparisonCoins, setComparisonCoins] = useState([]);
  const [marketSentiment, setMarketSentiment] = useState(72);

  // Fetch live prices
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const ids = watchlist.map(c => c.id).join(",");
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
        const data = await res.json();
        const updated = watchlist.map(c => ({
          ...c,
          price: data[c.id]?.usd || 0,
          change24h: data[c.id]?.usd_24h_change || 0,
        }));
        setWatchlist(updated);

        if (pinnedCoin) {
          setPinnedCoin(updated.find(c => c.id === pinnedCoin.id));
        }

        calculatePortfolio(updated);
      } catch (err) {
        console.error(err);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, [watchlist, pinnedCoin]);

  // Portfolio calculation
  const calculatePortfolio = (coins) => {
    let totalValue = 0;
    let totalInvested = 0;

    const updatedPortfolio = portfolio.map(item => {
      const coin = coins.find(c => c.id === item.id) || { price: 0 };
      const currentValue = coin.price * item.quantity;
      const invested = item.buyPrice * item.quantity;
      totalValue += currentValue;
      totalInvested += invested;

      return {
        ...item,
        currentPrice: coin.price,
        value: currentValue,
        profit: currentValue - invested,
        change: invested ? ((coin.price - item.buyPrice) / item.buyPrice) * 100 : 0
      };
    });

    setPortfolioValue(totalValue);
    setTotalInvestment(totalInvested);
    setPortfolioChange(totalInvested ? ((totalValue - totalInvested) / totalInvested) * 100 : 0);
  };

  // Autocomplete suggestions
  useEffect(() => {
    if (!newAlertCoin) {
      setSuggestions([]);
      setSelectedCoin(null);
      return;
    }
    const filtered = watchlist.filter(
      c => c.name.toLowerCase().includes(newAlertCoin.toLowerCase()) || c.symbol.toLowerCase().includes(newAlertCoin.toLowerCase())
    );
    setSuggestions(filtered);
  }, [newAlertCoin, watchlist]);

  // Placeholder news
  useEffect(() => {
    setNews([
      { title: "Bitcoin Reaches New All-Time High", source: "CryptoNews", url: "#" },
      { title: "Ethereum 2.0 Upgrade Nears Completion", source: "Blockchain Daily", url: "#" },
      { title: "Elon Musk Tweets About Dogecoin Again", source: "Twitter", url: "#" },
      { title: "New Regulations Proposed for Crypto Exchanges", source: "Financial Times", url: "#" },
    ]);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleSelectSuggestion = (coin) => {
    setSelectedCoin(coin);
    setNewAlertCoin(coin.name);
    setNewAlertPrice(coin.price);
    setSuggestions([]);
  };

  const handleAddAlert = () => {
    if (!selectedCoin && !newAlertCoin) return;
    const coin = selectedCoin || watchlist.find(c => c.name.toLowerCase() === newAlertCoin.toLowerCase());
    if (!coin || !newAlertPrice) return;
    setAlerts(prev => [...prev, { ...coin, alertPrice: Number(newAlertPrice), price: coin.price }]);
    setNewAlertCoin("");
    setNewAlertPrice("");
    setSelectedCoin(null);
  };

  const pinCoin = (coin) => setPinnedCoin(coin);

  const addToComparison = (coin) => {
    if (!comparisonCoins.find(c => c.id === coin.id)) {
      setComparisonCoins(prev => [...prev, coin]);
    }
  };

  // Pinned coin chart data
  const chartData = pinnedCoin ? {
    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today'],
    datasets: [{
      label: `${pinnedCoin.symbol} Price`,
      data: [
        pinnedCoin.price * 0.85, 
        pinnedCoin.price * 0.87, 
        pinnedCoin.price * 0.92, 
        pinnedCoin.price * 0.96, 
        pinnedCoin.price * 0.98, 
        pinnedCoin.price * 0.99, 
        pinnedCoin.price
      ],
      fill: true,
      backgroundColor: "rgba(13, 110, 253, 0.2)",
      borderColor: "#0d6efd",
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: "#0d6efd",
    }]
  } : null;

  const allocationData = {
    labels: portfolio.map(item => item.symbol),
    datasets: [{
      data: portfolio.map(item => item.value || 0),
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'],
    }]
  };

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Crypto Dashboard</h2>
        <div>
          <span className="me-3">Welcome, <strong>{user.username}</strong></span>
          <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${activeTab==="dashboard"?"active":""}`} onClick={()=>setActiveTab("dashboard")}>
            <FaChartLine /> Dashboard
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab==="portfolio"?"active":""}`} onClick={()=>setActiveTab("portfolio")}>
            <GiProfit /> Portfolio
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab==="news"?"active":""}`} onClick={()=>setActiveTab("news")}>
            <FaNewspaper /> News
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab==="compare"?"active":""}`} onClick={()=>setActiveTab("compare")}>
            <FaExchangeAlt /> Compare
          </button>
        </li>
      </ul>

      {/* Tab Content */}
      {activeTab === "dashboard" && (
        <div className="row">
          {/* Watchlist */}
          <div className="col-md-8">
            <div className="card mb-4">
              <div className="card-header">
                <h5>Watchlist</h5>
              </div>
              <div className="card-body row row-cols-2 g-3">
                {watchlist.map(coin => (
                  <div key={coin.id} className="col">
                    <div className="card p-2 d-flex flex-row align-items-center justify-content-between">
                      <div className="d-flex align-items-center gap-2">
                        <img src={coin.image} alt={coin.name} width="30" height="30" />
                        <div>
                          <div>{coin.symbol}</div>
                          <small>{coin.name}</small>
                        </div>
                      </div>
                      <div className="text-end">
                        <div>${coin.price.toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })}</div>
                        <div className={coin.change24h>=0?"text-success":"text-danger"}>
                          {coin.change24h>=0?"+":""}{coin.change24h.toFixed(2)}%
                        </div>
                        <button className="btn btn-sm btn-outline-primary mt-1" onClick={()=>pinCoin(coin)}>
                          <FaThumbtack />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pinned Coin Chart */}
            {pinnedCoin && (
              <div className="card mb-4">
                <div className="card-header">
                  <h5>{pinnedCoin.name} Price Chart</h5>
                </div>
                <div className="card-body">
                  <Line data={chartData} options={{ responsive:true, plugins:{legend:{display:false}}}}/>
                </div>
              </div>
            )}
          </div>

          {/* Alerts and Portfolio Summary */}
          <div className="col-md-4">
            {/* Price Alerts */}
            <div className="card mb-4">
              <div className="card-header"><h5>Price Alerts</h5></div>
              <div className="card-body">
                <div className="mb-2">
                  <input type="text" className="form-control mb-2" placeholder="Coin" value={newAlertCoin} onChange={e=>setNewAlertCoin(e.target.value)} />
                  {suggestions.length>0 && (
                    <ul className="list-group position-absolute w-100 z-3">
                      {suggestions.map(c=>(
                        <li key={c.id} className="list-group-item list-group-item-action" style={{cursor:'pointer'}} onClick={()=>handleSelectSuggestion(c)}>
                          {c.name} ({c.symbol}) - ${c.price.toLocaleString()}
                        </li>
                      ))}
                    </ul>
                  )}
                  <input type="number" className="form-control mb-2" placeholder="Alert Price" value={newAlertPrice} onChange={e=>setNewAlertPrice(e.target.value)} />
                  <button className="btn btn-primary w-100" onClick={handleAddAlert}>Set Alert</button>
                </div>
                <div>
                  {alerts.map((alert,i)=>(
                    <div key={i} className="d-flex justify-content-between border p-2 mb-2 rounded">
                      <div><strong>{alert.symbol}</strong> Alert: ${alert.alertPrice}</div>
                      <div className={alert.price>=alert.alertPrice?"text-success":"text-danger"}>
                        Current: ${alert.price.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Portfolio Summary */}
            <div className="card">
              <div className="card-header"><h5>Portfolio Summary</h5></div>
              <div className="card-body">
                <div className="mb-2">Total Value: ${portfolioValue.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                <div className={portfolioChange>=0?"text-success":"text-danger"}>Change: {portfolioChange>=0?"+":""}{portfolioChange.toFixed(2)}%</div>
                <div className={portfolioValue>=totalInvestment?"text-success":"text-danger"}>P/L: ${(portfolioValue-totalInvestment).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Other tabs (portfolio, news, compare) can follow same Bootstrap card/grid layout */}
    </div>
  );
};

export default Dashboard;
