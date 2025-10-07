import { Router } from "express";
import { MovieController } from "../controllers/MovieController.js";

export const createMovieRouter = ({ movieModel }) => {
    const moviesRouter = Router();

    const movieController = new MovieController({ movieModel });

    moviesRouter.get("/", movieController.getAll);
    moviesRouter.get("/:id", movieController.getById);
    moviesRouter.post("/new", movieController.create);
    moviesRouter.delete("/remove/:id", movieController.delete);
    moviesRouter.patch("/update/:id", movieController.update);

    return moviesRouter;
};
