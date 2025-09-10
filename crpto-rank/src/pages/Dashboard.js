
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Line } from "react-chartjs-2";
import "chart.js/auto";
import { FaThumbtack, FaBell, FaSignOutAlt, FaSearch } from "react-icons/fa";
import { BsGraphUp, BsGraphDown, BsCurrencyBitcoin } from "react-icons/bs";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user] = useState({ username: "JohnDoe", email: "johndoe@example.com" });


  const [watchlist, setWatchlist] = useState([
    { id: "bitcoin", name: "Bitcoin", symbol: "BTC", image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png", price: 0, change24h: 0 },
    { id: "ethereum", name: "Ethereum", symbol: "ETH", image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png", price: 0, change24h: 0 },
    { id: "bnb", name: "Binance Coin", symbol: "BNB", image: "https://assets.coingecko.com/coins/images/825/large/binance-coin-logo.png", price: 0, change24h: 0 },
    { id: "dogecoin", name: "Dogecoin", symbol: "DOGE", image: "https://assets.coingecko.com/coins/images/5/large/dogecoin.png", price: 0, change24h: 0 },
  ]);

  
  const [alerts, setAlerts] = useState([]);
  const [newAlertCoin, setNewAlertCoin] = useState("");
  const [newAlertPrice, setNewAlertPrice] = useState("");
  const [selectedCoin, setSelectedCoin] = useState(null);

 
  const [pinnedCoin, setPinnedCoin] = useState(null);
  const [marketSentiment, setMarketSentiment] = useState(72);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setIsLoading(true);
        const ids = watchlist.map(c => c.id).join(",");
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
        const data = await res.json();

        const updatedWatchlist = watchlist.map(coin => ({
          ...coin,
          price: data[coin.id]?.usd || 0,
          change24h: data[coin.id]?.usd_24h_change || 0
        }));
        setWatchlist(updatedWatchlist);

        
        if (pinnedCoin) {
          const updatedPinned = updatedWatchlist.find(c => c.id === pinnedCoin.id);
          setPinnedCoin(updatedPinned);
        }

      
        setAlerts(prevAlerts => 
          prevAlerts.map(alert => {
            const updatedCoin = updatedWatchlist.find(c => c.id === alert.id);
            return updatedCoin ? { ...alert, price: updatedCoin.price } : alert;
          })
        );
        
        setTimeout(() => setIsLoading(false), 500);
      } catch (err) {
        console.error("Error fetching prices:", err);
        setIsLoading(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, [watchlist, pinnedCoin]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleAddAlert = () => {
    if (!newAlertCoin || !newAlertPrice) return;
    
   
    const coin = watchlist.find(c => 
      c.name.toLowerCase() === newAlertCoin.toLowerCase() || 
      c.symbol.toLowerCase() === newAlertCoin.toLowerCase()
    );
    
    if (!coin) return;
    
    setAlerts(prev => [
      ...prev,
      { 
        id: coin.id,
        name: coin.name, 
        symbol: coin.symbol, 
        image: coin.image,
        alertPrice: parseFloat(newAlertPrice), 
        price: coin.price, 
        triggered: false 
      }
    ]);
    setNewAlertCoin("");
    setNewAlertPrice("");
  };

  const removeAlert = (index) => {
    setAlerts(prev => prev.filter((_, i) => i !== index));
  };

  const pinCoin = coin => setPinnedCoin(coin);

  const chartData = pinnedCoin ? {
    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today'],
    datasets: [
      {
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
      },
    ],
  } : null;

  return (
    <div className="dashboard-container">
   
      <header className="dashboard-header bg-dark text-white p-3">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <BsCurrencyBitcoin className="fs-3 text-primary me-2" />
              <h1 className="h4 mb-0 fw-bold">CryptoDashboard</h1>
            </div>
            <div className="d-flex align-items-center">
              <span className="me-3">Welcome, <strong>{user.username}</strong></span>
              <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
                <FaSignOutAlt className="me-1" /> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-4">
        <div className="row">
          <div className="col-lg-8">
          
            <div className="card mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Market Overview</h5>
                <span className="badge bg-secondary">
                  Sentiment: 
                  <span className={marketSentiment > 50 ? "text-success ms-1" : "text-danger ms-1"}>
                    {marketSentiment > 50 ? "Greed" : "Fear"} ({marketSentiment})
                  </span>
                </span>
              </div>
              <div className="card-body">
                <div className="row row-cols-1 row-cols-md-2 g-3">
                  {watchlist.map(coin => (
                    <div key={coin.id} className="col">
                      <div className={`card h-100 ${pinnedCoin?.id === coin.id ? 'border-primary' : ''}`}>
                        <div className="card-body">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div className="d-flex align-items-center">
                              <img src={coin.image} alt={coin.name} width="32" height="32" className="me-2" />
                              <div>
                                <h6 className="mb-0 fw-bold">{coin.symbol}</h6>
                                <small className="text-muted">{coin.name}</small>
                              </div>
                            </div>
                            <button 
                              className={`btn btn-sm ${pinnedCoin?.id === coin.id ? 'btn-primary' : 'btn-outline-primary'}`}
                              onClick={() => pinCoin(coin)}
                            >
                              <FaThumbtack />
                            </button>
                          </div>
                          <div className="d-flex justify-content-between align-items-end">
                            <div className="h5 mb-0 fw-bold">
                              ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <div className={coin.change24h >= 0 ? "text-success" : "text-danger"}>
                              <span className="d-flex align-items-center fw-bold">
                                {coin.change24h >= 0 ? <BsGraphUp className="me-1" /> : <BsGraphDown className="me-1" />}
                                {Math.abs(coin.change24h).toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

         
            {pinnedCoin && (
              <div className="card mb-4">
                <div className="card-header bg-white">
                  <div className="d-flex align-items-center">
                    <img src={pinnedCoin.image} alt={pinnedCoin.name} width="24" height="24" className="me-2" />
                    <h5 className="mb-0">{pinnedCoin.name} ({pinnedCoin.symbol}) Price Chart</h5>
                  </div>
                </div>
                <div className="card-body">
                  <Line 
                    data={chartData} 
                    options={{ 
                      responsive: true,
                      plugins: {
                        legend: {
                          display: false
                        }
                      }
                    }} 
                  />
                </div>
              </div>
            )}
          </div>

          <div className="col-lg-4">
          
            <div className="card mb-4">
              <div className="card-header bg-white">
                <h5 className="card-title mb-0 d-flex align-items-center">
                  <FaBell className="me-2 text-warning" /> Price Alerts
                </h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Coin</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter coin name..."
                      value={newAlertCoin}
                      onChange={e => setNewAlertCoin(e.target.value)}
                      list="coin-suggestions"
                    />
                    <datalist id="coin-suggestions">
                      {watchlist.map(coin => (
                        <option key={coin.id} value={coin.name} />
                      ))}
                    </datalist>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Alert Price ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter price..."
                    value={newAlertPrice}
                    onChange={e => setNewAlertPrice(e.target.value)}
                    step="0.0001"
                  />
                </div>
                <button 
                  className="btn btn-primary w-100"
                  onClick={handleAddAlert}
                  disabled={!newAlertCoin || !newAlertPrice}
                >
                  Set Alert
                </button>

                <div className="mt-4">
                  <h6 className="mb-3 border-bottom pb-2">Active Alerts</h6>
                  {alerts.length === 0 ? (
                    <p className="text-muted text-center py-3">No alerts set</p>
                  ) : (
                    alerts.map((alert, idx) => (
                      <div key={idx} className={`card mb-3 ${alert.price >= alert.alertPrice ? "border-success" : "border-primary"}`}>
                        <div className="card-body py-2">
                          <div className="d-flex justify-content-between align-items-start">
                            <div className="flex-grow-1">
                              <div className="d-flex align-items-center mb-1">
                                <img src={alert.image} alt={alert.name} width="24" height="24" className="me-2" />
                                <strong>{alert.symbol}</strong>
                                <button 
                                  className="btn btn-sm btn-link text-danger ms-auto"
                                  onClick={() => removeAlert(idx)}
                                  title="Remove alert"
                                >
                                  ×
                                </button>
                              </div>
                              <div className="d-flex justify-content-between">
                                <div>
                                  <small className="text-muted">Alert at: ${alert.alertPrice.toFixed(4)}</small>
                                </div>
                                <div>
                                  <small className="text-muted">Current: ${alert.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</small>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className={`text-center mt-2 fw-bold ${alert.price >= alert.alertPrice ? "text-success" : "text-primary"}`}>
                            {alert.price >= alert.alertPrice ? "Target Reached! 🎯" : "Waiting for target"}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          
            <div className="card">
              <div className="card-header bg-white">
                <h5 className="card-title mb-0">Market Statistics</h5>
              </div>
              <div className="card-body">
                <div className="d-grid gap-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted">Total Market Cap</div>
                    <div className="fw-bold">$2.5T</div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted">24h Volume</div>
                    <div className="fw-bold">$120B</div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted">BTC Dominance</div>
                    <div className="fw-bold">42.5%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

   
      <style jsx>{`
        .dashboard-container {
          min-height: 100vh;
          background-color: #f8f9fa;
        }
        
        .dashboard-header {
          border-bottom: 1px solid rgba(0,0,0,0.1);
        }
        
        .card {
          border: 1px solid rgba(0,0,0,0.125);
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .card-header {
          border-bottom: 1px solid rgba(0,0,0,0.1);
          background-color: #f8f9fa;
        }
        
        .table th {
          border-top: none;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;