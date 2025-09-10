// src/pages/Home.js
import React, { useEffect, useState } from "react";
import { FaStar, FaRegStar } from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

const Home = () => {
  const [coins, setCoins] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [news, setNews] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const placeholders = ["BTC/USDT", "ETH/USDT", "BNB/USDT", "XRP/USDT", "DOGE/USDT"];

  // Fetch top 50 coins for search
  useEffect(() => {
    fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1"
    )
      .then((res) => res.json())
      .then((data) => setCoins(data))
      .catch((err) => console.error(err));
  }, []);

  // Fetch crypto news
  useEffect(() => {
    fetch("https://min-api.cryptocompare.com/data/v2/news/?lang=EN")
      .then((res) => res.json())
      .then((data) => setNews(data.Data.slice(0, 10)))
      .catch((err) => console.error(err));
  }, []);

  // Rotate search placeholder
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleFavorite = (coin) => {
    setFavorites((prev) =>
      prev.some((fav) => fav.id === coin.id)
        ? prev.filter((fav) => fav.id !== coin.id)
        : [...prev, coin]
    );
  };

  // Filter coins based on search text
  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(searchText.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(searchText.toLowerCase())
  );

  // Show only top 5 coins initially if no search
  const coinsToDisplay = searchText ? filteredCoins : coins.slice(0, 5);

  return (
    <div className="container py-5">

      {/* Heading */}
      <div className="mb-4">
        <h1 className="display-5">Top Cryptocurrencies</h1>
      </div>

      {/* Search */}
      <div className="mb-4 d-flex justify-content-start">
        <input
          type="text"
          className="form-control w-50"
          placeholder={placeholders[placeholderIndex]}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      {/* Coins Table */}
      <div className="table-responsive mb-5">
        <table className="table table-hover align-middle text-start">
          <thead className="table-dark">
            <tr>
              <th>#</th>
              <th>Coin</th>
              <th>Price</th>
              <th>24h Change</th>
              <th>Market Cap</th>
              <th>Pin</th>
            </tr>
          </thead>
          <tbody>
            {coinsToDisplay.map((coin, index) => (
              <tr key={coin.id}>
                <td>{index + 1}</td>
                <td className="d-flex align-items-center">
                  <img
                    src={coin.image}
                    alt={coin.name}
                    width="30"
                    height="30"
                    className="me-2"
                  />
                  {coin.name} ({coin.symbol.toUpperCase()})
                </td>
                <td>${coin.current_price.toLocaleString()}</td>
                <td className={coin.price_change_percentage_24h > 0 ? "text-success" : "text-danger"}>
                  {coin.price_change_percentage_24h.toFixed(2)}%
                </td>
                <td>${coin.market_cap.toLocaleString()}</td>
                <td>
                  <button
                    className="btn btn-link p-0"
                    onClick={() => toggleFavorite(coin)}
                  >
                    {favorites.some((fav) => fav.id === coin.id) ? (
                      <FaStar className="text-warning" />
                    ) : (
                      <FaRegStar className="text-secondary" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pinned Coins */}
      {favorites.length > 0 && (
        <div className="mb-5">
          <h2 className="mb-3">Pinned Coins</h2>
          <div className="row">
            {favorites.map((coin) => (
              <div key={coin.id} className="col-md-6 col-lg-4 mb-3">
                <div className="card h-100 text-center p-3 shadow-sm">
                  <img src={coin.image} alt={coin.name} className="mx-auto mb-2" width="50" />
                  <h5 className="card-title">
                    {coin.name} ({coin.symbol.toUpperCase()})
                  </h5>
                  <p className="mb-1">Price: ${coin.current_price.toLocaleString()}</p>
                  <p className={coin.price_change_percentage_24h > 0 ? "text-success" : "text-danger"}>
                    {coin.price_change_percentage_24h.toFixed(2)}%
                  </p>
                  <p className="mb-0">Market Cap: ${coin.market_cap.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* News Section */}
      <div className="mb-5">
        <h2 className="mb-3">Crypto News</h2>
        <Swiper
          modules={[Autoplay]}
          spaceBetween={20}
          slidesPerView={2}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          loop={true}
          breakpoints={{
            0: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
          }}
        >
          {news.map((article, index) => (
            <SwiperSlide key={index}>
              <div className="card mx-auto" style={{ width: "75%" }}>
                {article.imageurl && (
                  <img src={article.imageurl} className="card-img-top" alt={article.title} />
                )}
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{article.title}</h5>
                  <p className="card-text text-muted">{article.source_info?.name}</p>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary mt-auto"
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
  );
};

export default Home;
