import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";

type ReverseResponse = {
  distanceKm: number;
  passes: {
    round: number;
    passedDate: string;
  }[];
};

export default function Reverse() {
  const [result, setResult] = useState<ReverseResponse | null>(null);
  const [lat, setLat] = useState<number | null>(null);
  const [lon, setLon] = useState<number | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  const from = location.state?.from || "";

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "",
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const latParam = params.get("lat");
    const lonParam = params.get("lon");

    if (latParam && lonParam) {
      setLat(parseFloat(latParam));
      setLon(parseFloat(lonParam));
    }
  }, [location.search]);

  useEffect(() => {
    if (lat == null || lon == null) return;

    fetch(`http://localhost:3001/reverse-location?lat=${lat}&lon=${lon}`)
      .then((res) => res.json())
      .then((json) => setResult(json));
  }, [lat, lon]);

  if (!isLoaded || lat == null || lon == null) return <p>読み込み中...</p>;
  if (!result) return <p>計算中...</p>;

  return (
    <div className="container">
      <h1>逆探知結果</h1>

      <div className="section">
        <p><strong>距離:</strong> {result.distanceKm.toFixed(2)} km</p>
      </div>

      <div className="section">
        <h2>通過日時（各周）</h2>
        <ul className="passes-list">
          {result.passes.map((p) => (
            <li key={p.round}>
              <strong>{p.round}周目:</strong> {new Date(p.passedDate).toLocaleString()}
            </li>
          ))}
        </ul>
      </div>

      <div className="section">
        <h2>地図</h2>
        <div className="map-wrapper">
          <GoogleMap
            zoom={4}
            center={{ lat, lng: lon }}
            mapContainerStyle={{ width: "100%", height: "400px" }}
            onClick={(e) => {
              if (e.latLng) {
                setLat(e.latLng.lat());
                setLon(e.latLng.lng());
              }
            }}
          >
            <Marker
              position={{ lat, lng: lon }}
              draggable={true}
              onDragEnd={(e) => {
                setLat(e.latLng?.lat() || lat);
                setLon(e.latLng?.lng() || lon);
              }}
            />
          </GoogleMap>
        </div>
      </div>

      <button onClick={() => navigate(`/result${from}`)}>結果に戻る</button>
      <br /><br />
      <button onClick={() => navigate("/")}>ホームに戻る</button>
    </div>
  );
}
