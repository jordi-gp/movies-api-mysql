import z from "zod";
const validGenre = [
    "Action",
    "Adventure",
    "Comedy",
    "Drama",
    "Fantasy",
    "Horror",
    "Thriller",
    "Sci-Fi",
];

/**
 * Validaciones con la libreria zod, de esta forma
 * queda mucho más limpio y sencillo de leer
 */
const movieSchema = z.object({
    title: z.string({
        invalid_type_error: "Movie title must be a string",
        required_error: "Movie title is required",
    }),
    year: z.number().int().min(1900).max(2050),
    rate: z.number().min(0).max(10).default(5),
    director: z.string({
        invalid_type_error: "Director must be a string",
        required_error: "Director is required",
    }),
    duration: z.number().min(0).max(250),
    poster: z.url({
        error: "Poster must be a valid URL",
    }),
    genre: z.array((z.enum(validGenre))),
});

export function validateMovie(object) {
    return movieSchema.safeParse(object);
}

/**
 * Esta función lo que hace es convertir todas las
 * propiedades del Schenma en opcionales y tan sólo
 * valida aquellas que tengan un valor a la hora de
 * actualizar la pelicula
 */
export function validatePartialMovie(object) {
    return movieSchema.partial().safeParse(object);
}
