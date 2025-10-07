import mysql from "mysql2/promise";

const dbConfig = {
    host: "localhost",
    port: 3306,
    user: "root",
    password: "root",
    database: "moviesdb",
};

const connection = await mysql.createConnection(dbConfig);

//#region CONSULTAS SQL
const generateUUID = `SELECT UUID() AS uuid`;

const getAllConsult = `
    SELECT BIN_TO_UUID(movie.id) AS id,
    movie.title,
    movie.year,
    movie.duration,
    movie.poster,
    movie.rate,
    genre.name AS genre
    FROM moviesdb.movie AS movie
    INNER JOIN moviesdb.movie_genres AS movie_genre
    ON movie.id = movie_genre.movie_id
    INNER JOIN moviesdb.genre AS genre
    ON movie_genre.genre_id = genre.id;
`;

const getAllFilterByGenre = `
    SELECT BIN_TO_UUID(movie.id) AS id,
    movie.title,
    movie.year,
    movie.duration,
    movie.poster,
    movie.rate,
    genre.name AS genre
    FROM moviesdb.movie AS movie
    INNER JOIN moviesdb.movie_genres AS movie_genre
    ON movie.id = movie_genre.movie_id
    INNER JOIN moviesdb.genre AS genre
    ON movie_genre.genre_id = genre.id
    WHERE genre.name = ?;
`;

const getFilteredById = `
    SELECT BIN_TO_UUID(movie.id) AS id,
    movie.title,
    movie.year,
    movie.duration,
    movie.poster,
    movie.rate,
    genre.name AS genre
    FROM moviesdb.movie AS movie
    INNER JOIN moviesdb.movie_genres AS movie_genre
    ON movie.id = movie_genre.movie_id
    INNER JOIN moviesdb.genre AS genre
    ON movie_genre.genre_id = genre.id
    WHERE BIN_TO_UUID(movie.id) = ?;
`;

const createMovie = `
    INSERT INTO moviesdb.movie (
        id,
        title,
        year,
        director,
        duration,
        poster,
        rate
    ) VALUES (
        UUID_TO_BIN(?),
        ?,
        ?,
        ?,
        ?,
        ?,
        ?
    );
`;

const getGenreId = `SELECT id AS genreId FROM moviesdb.genre WHERE name = ?;`;

const addGenreToMovie = `
    INSERT INTO moviesdb.movie_genres (
        movie_id,
        genre_id
    ) VALUES (
        UUID_TO_BIN(?),
        ?
    );
`;

const deleteMovie = `DELETE FROM moviesdb.movie WHERE id = UUID_TO_BIN(?)`;
//#endregion

export class MovieModel {
    static async getAll({ genre }) {
        if (genre) {
            const movieGenre = genre.toLowerCase();
            const [filteredMovies] = await connection.query(
                getAllFilterByGenre,
                [movieGenre]
            );
            return filteredMovies;
        }

        const [movies] = await connection.query(getAllConsult);
        return movies;
    }

    static async getById({ id }) {
        const [movie] = await connection.query(getFilteredById, [id]);
        return movie;
    }

    static async create({ input }) {
        const { 
            title,
            year,
            director,
            duration,
            poster,
            rate,
            genre
        } = input;

        //#region Creación de la película
        const [uuidResult] = await connection.query(generateUUID);
        const [{uuid}] = uuidResult;

        try {
            const result = await connection.query(createMovie, [
                uuid,
                title,
                year,
                director,
                duration,
                poster,
                rate,
            ]);
        } catch(e) {
            throw new Error('Error al crear la película');
        }
        //#endregion

        //#region Añadido del género a la película
        const [genreResult] = await connection.query(getGenreId, [genre]);
        const [{genreId}] = genreResult;

        try {
            const result = await connection.query(addGenreToMovie, [uuid, genreId]);
        } catch(e) {
            throw new Error('Error al añadir género a la película');
        }
        //#endregion

        const [movie] = await connection.query(getFilteredById, [uuid]);
        return movie[0];
    }

    static async delete({ id }) {
        try {
            const [result] = await connection.query(deleteMovie, [id]);
            return result; 
        } catch(e) {
            throw new Error("Error al eliminar la película");
        }
    }

    static async update({ id, input }) {
        const keys = Object.keys(input);

        const setClause = keys.map(key => `${key} = ?`).join(", ");
        const values = Object.values(input);
        const query = `UPDATE movie SET ${setClause} WHERE id = UUID_TO_BIN(?)`;

        try {
            const [result] = await connection.query(query, [...values, id]);
        } catch(e) {
            throw new Error("Error al actualizar la película");
        }

        const [movie] = await connection.query(getFilteredById, [id]);
        return movie;
    }
}
