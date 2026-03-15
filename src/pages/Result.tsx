import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

type LocationResponse = {
  message: string;
  lat: number;
  lon: number;
  earthRounds: number;
  totalRolls: number;
};

export default function Result() {
  const [data, setData] = useState<LocationResponse | null>(null);
  const [address, setAddress] = useState<string>("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const direction = params.get("direction") || "east";

    fetch(`http://localhost:3001/location?direction=${direction}`)
      .then((res) => res.json())
      .then(async (json) => {
        setData(json);

        const res2 = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${json.lat}&lon=${json.lon}`
        );
        const addrJson = await res2.json();
        setAddress(addrJson.display_name || "住所が取得できませんでした");
      });
  }, [location.search]);

  if (!data) return <p>計算中...</p>;

  return (
    <div className="container">
      <h1>計算結果</h1>

      <div className="section">
        <p>{data.message}</p>
        <p><strong>緯度:</strong> {data.lat}</p>
        <p><strong>経度:</strong> {data.lon}</p>
      </div>

      <div className="section">
        <h2>地球周回数</h2>
        <p className="big-number">{data.earthRounds.toFixed(2)} 周</p>
      </div>

      <div className="section">
        <h2>でんぐり返し総回数</h2>
        <p className="big-number">{Math.floor(data.totalRolls).toLocaleString()} 回</p>
      </div>

      <div className="section">
        <h2>住所</h2>
        <p>{address}</p>
      </div>

      <div className="section">
        <h2>Google Maps</h2>
        <div className="map-wrapper">
          <iframe
            title="google-map"
            width="100%"
            height="400"
            style={{ border: 0, borderRadius: "12px" }}
            loading="lazy"
            allowFullScreen
            src={`https://www.google.com/maps?q=${data.lat},${data.lon}&z=5&output=embed`}
          />
        </div>
      </div>

      <button
        onClick={() =>
          navigate(`/reverse?lat=${data.lat}&lon=${data.lon}`, {
            state: { from: location.search },
          })
        }
      >
        この地点をいつ通過したか調べる
      </button>

      <br /><br />

      <button onClick={() => navigate("/")}>ホームに戻る</button>
    </div>
  );
}
