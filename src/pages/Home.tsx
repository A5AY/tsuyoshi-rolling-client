import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Home() {
  const navigate = useNavigate();
  const [direction, setDirection] = useState("east");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");

  const handleClick = () => {
    const query = new URLSearchParams();
    query.set("direction", direction);
    if (date) query.set("date", date);
    navigate(`/result?${query.toString()}`);
  };

  const handleReverseSearch = async () => {
    if (!place) return;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        place
      )}&format=json&limit=1`
    );
    const json = await res.json();

    if (json.length === 0) {
      alert("場所が見つかりませんでした");
      return;
    }

    navigate(`/reverse?lat=${json[0].lat}&lon=${json[0].lon}`);
  };

  return (
    <div className="container">
      <h1>草彅剛 でんぐり返し現在地</h1>

      <div className="section">
        <h2>現在地を計算</h2>

        <label>方角：</label>
        <select value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option value="east">東</option>
          <option value="west">西</option>
          <option value="north">北</option>
          <option value="south">南</option>
          <option value="northeast">北東</option>
          <option value="southeast">南東</option>
          <option value="northwest">北西</option>
          <option value="southwest">南西</option>
        </select>

        <br /><br />

        <label>日付（任意）：</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

        <br /><br />
        <button onClick={handleClick}>計算する</button>
      </div>

      <hr />

      <div className="section">
        <h2>任意の場所を逆探知</h2>
        <input
          type="text"
          placeholder="例: Washington DC / 東京駅 / 35.6,139.7"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
        <br /><br />
        <button onClick={handleReverseSearch}>逆探知する</button>
      </div>
    </div>
  );
}
