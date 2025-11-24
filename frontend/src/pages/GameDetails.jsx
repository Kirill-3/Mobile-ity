import { useEffect, useState } from "react";
import { useParams } from "react-router";

export default function GameDetails() {
  const { id } = useParams();
  const [game, setGame] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:8000/api/games/${id}/`)
      .then(res => res.json())
      .then(data => setGame(data));
  }, [id]);

  if (!game) return <p>Loading...</p>;

  return (
    <div className="game-details">
      <h1>{game.title}</h1>
      <img src={game.icon_url} alt={game.title} />
      <p>{game.description}</p>

      <p>Developer: {game.developer}</p>
      <p>Released: {game.release_date}</p>
      <p>Age Rating: {game.age_rating}+</p>
      <p>General Rating: {game.general_rating} ⭐</p>

      <a href={game.game_url} target="_blank">Play on Store</a>

      <iframe
        width="560"
        height="315"
        src={game.trailer_url.replace("watch?v=", "embed/")}
      />
    </div>
  );
}
