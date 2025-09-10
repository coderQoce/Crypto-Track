
import React, { useEffect, useState } from "react";
import { FaStar, FaRegStar, FaSearch, FaChartLine, FaRocket, FaBolt } from "react-icons/fa";
import { BsGraphUp, BsGraphDown, BsCurrencyBitcoin } from "react-icons/bs";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

const Home = () => {
  const [coins, setCoins] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [news, setNews] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const placeholders = ["BTC/USDT", "ETH/USDT", "BNB/USDT", "XRP/USDT", "DOGE/USDT"];

 
  useEffect(() => {
    setIsLoading(true);
    fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1"
    )
      .then((res) => res.json())
      .then((data) => {
        setCoins(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetch("https://min-api.cryptocompare.com/data/v2/news/?lang=EN")
      .then((res) => res.json())
      .then((data) => setNews(data.Data.slice(0, 10)))
      .catch((err) => console.error(err));
  }, []);

  
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleFavorite = (coin) => {
    setFavorites((prev) =>
      prev.some((fav) => fav.id === coin.id)
        ? prev.filter((fav) => fav.id !== coin.id)
        : [...prev, coin]
    );
  };

 
  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(searchText.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(searchText.toLowerCase())
  );

 
  const coinsToDisplay = searchText ? filteredCoins : coins.slice(0, 5);

  
  const topGainers = [...coins].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 3);
  const topLosers = [...coins].sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h).slice(0, 3);

  return (
    <div className="home-container">
      <div className="container py-4">
     
        <div className="hero-section text-center mb-5">
          <div className="d-flex align-items-center justify-content-center mb-3">
            <BsCurrencyBitcoin className="text-primary me-2" size={32} />
            <h1 className="h2 mb-0 fw-bold">Crypto Dashboard</h1>
          </div>
          <p className="text-muted mb-4">Track, analyze, and stay updated with the cryptocurrency market</p>
          
    
          <div className="search-container mx-auto mb-5" style={{ maxWidth: '500px' }}>
            <div className="position-relative">
              <FaSearch className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
              <input
                type="text"
                className="form-control ps-5 py-2"
                placeholder={`Search ${placeholders[placeholderIndex]}...`}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ borderRadius: '50px' }}
              />
            </div>
          </div>
        </div>

        {/* Market Overview Cards */}
        <div className="row mb-5">
          <div className="col-md-4 mb-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-header bg-transparent border-0 d-flex align-items-center">
                <FaChartLine className="text-success me-2" />
                <h5 className="mb-0">Top Gainers</h5>
              </div>
              <div className="card-body">
                {topGainers.map((coin, index) => (
                  <div key={coin.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div className="d-flex align-items-center">
                      <img src={coin.image} alt={coin.name} width="24" height="24" className="me-2" />
                      <span className="fw-medium">{coin.symbol.toUpperCase()}</span>
                    </div>
                    <span className="text-success fw-bold">
                      +{coin.price_change_percentage_24h.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="col-md-4 mb-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-header bg-transparent border-0 d-flex align-items-center">
                <FaRocket className="text-primary me-2" />
                <h5 className="mb-0">Market Cap</h5>
              </div>
              <div className="card-body d-flex flex-column justify-content-center">
                <h2 className="display-6 text-center mb-2">
                  ${coins.reduce((sum, coin) => sum + coin.market_cap, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </h2>
                <p className="text-muted text-center mb-0">Global cryptocurrency market capitalization</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4 mb-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-header bg-transparent border-0 d-flex align-items-center">
                <FaBolt className="text-danger me-2" />
                <h5 className="mb-0">Top Losers</h5>
              </div>
              <div className="card-body">
                {topLosers.map((coin, index) => (
                  <div key={coin.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div className="d-flex align-items-center">
                      <img src={coin.image} alt={coin.name} width="24" height="24" className="me-2" />
                      <span className="fw-medium">{coin.symbol.toUpperCase()}</span>
                    </div>
                    <span className="text-danger fw-bold">
                      {coin.price_change_percentage_24h.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

       
        <div className="card border-0 shadow-sm mb-5">
          <div className="card-header bg-white py-3">
            <h3 className="mb-0">Cryptocurrency Market</h3>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Coin</th>
                    <th>Price</th>
                    <th>24h Change</th>
                    <th>Market Cap</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        <td colSpan="6">
                          <div className="d-flex justify-content-center py-4">
                            <div className="spinner-border text-primary" role="status">
                              <span className="visually-hidden">Loading...</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    coinsToDisplay.map((coin, index) => (
                      <tr key={coin.id}>
                        <td className="text-muted">{index + 1}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={coin.image}
                              alt={coin.name}
                              width="32"
                              height="32"
                              className="rounded-circle me-3"
                            />
                            <div>
                              <div className="fw-bold">{coin.name}</div>
                              <div className="text-muted">{coin.symbol.toUpperCase()}</div>
                            </div>
                          </div>
                        </td>
                        <td className="fw-medium">${coin.current_price.toLocaleString()}</td>
                        <td className={coin.price_change_percentage_24h > 0 ? "text-success fw-medium" : "text-danger fw-medium"}>
                          <span className="d-flex align-items-center">
                            {coin.price_change_percentage_24h > 0 ? <BsGraphUp className="me-1" /> : <BsGraphDown className="me-1" />}
                            {coin.price_change_percentage_24h.toFixed(2)}%
                          </span>
                        </td>
                        <td className="text-muted">${coin.market_cap.toLocaleString()}</td>
                        <td>
                          <button
                            className="btn btn-link p-0"
                            onClick={() => toggleFavorite(coin)}
                            title={favorites.some((fav) => fav.id === coin.id) ? "Remove from favorites" : "Add to favorites"}
                          >
                            {favorites.some((fav) => fav.id === coin.id) ? (
                              <FaStar className="text-warning" />
                            ) : (
                              <FaRegStar className="text-muted" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      
        {favorites.length > 0 && (
          <div className="mb-5">
            <h3 className="mb-4 border-bottom pb-2">Your Favorites</h3>
            <div className="row">
              {favorites.map((coin) => (
                <div key={coin.id} className="col-md-6 col-lg-4 mb-3">
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="card-body text-center">
                      <div className="position-relative d-inline-block mb-3">
                        <img src={coin.image} alt={coin.name} width="60" height="60" className="rounded-circle" />
                        <button 
                          className="btn btn-sm btn-danger position-absolute top-0 end-0 rounded-circle"
                          onClick={() => toggleFavorite(coin)}
                          style={{ width: '24px', height: '24px', padding: '0' }}
                          title="Remove from favorites"
                        >
                          ×
                        </button>
                      </div>
                      <h5 className="card-title">
                        {coin.name} <span className="text-muted">({coin.symbol.toUpperCase()})</span>
                      </h5>
                      <div className="fw-bold fs-5 mb-2">${coin.current_price.toLocaleString()}</div>
                      <div className={coin.price_change_percentage_24h > 0 ? "text-success fw-medium" : "text-danger fw-medium"}>
                        {coin.price_change_percentage_24h > 0 ? "+" : ""}{coin.price_change_percentage_24h.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

       
        <div className="mb-5">
          <h3 className="mb-4 border-bottom pb-2">Latest Crypto News</h3>
          <Swiper
            modules={[Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop={true}
            breakpoints={{
              768: { slidesPerView: 2 },
              992: { slidesPerView: 3 },
            }}
          >
            {news.map((article, index) => (
              <SwiperSlide key={index}>
                <div className="card h-100 border-0 shadow-sm">
                  {article.imageurl && (
                    <img 
                      src={article.imageurl} 
                      className="card-img-top" 
                      alt={article.title}
                      style={{ height: '180px', objectFit: 'cover' }}
                    />
                  )}
                  <div className="card-body">
                    <h6 className="card-title">{article.title}</h6>
                    <p className="card-text text-muted small">{article.source_info?.name}</p>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-primary btn-sm"
                    >
                      Read More
                    </a>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>

     
      <style jsx>{`
        .home-container {
          min-height: 100vh;
          background-color: #f8f9fa;
        }
        
        .hero-section {
          padding-top: 2rem;
        }
        
        .card {
          border-radius: 12px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        
        .card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
        }
        
        .table th {
          border-top: none;
          font-weight: 600;
          color: #6c757d;
        }
        
        .table td {
          vertical-align: middle;
        }
        
       
        @media (max-width: 768px) {
          .hero-section h1 {
            font-size: 2rem;
          }
          
          .search-container {
            max-width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;