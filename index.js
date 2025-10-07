import express, { json } from "express";
import { corsMiddleware } from "./middlewares/cors.js";
import { createMovieRouter } from "./routes/movies.js";
import { MovieModel } from "./models/mySQL/movie.js";

const PORT = process.env.PORT ?? 1234;

export const app = express();

app.use(json());
app.use(corsMiddleware);
app.disable("x-powered-by");

app.use("/movies", createMovieRouter({ movieModel: MovieModel }));

app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});
