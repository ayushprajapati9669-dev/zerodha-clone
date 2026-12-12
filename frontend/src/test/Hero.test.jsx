
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, test, expect } from "vitest";

import Hero from "../landing_page/home/Hero.jsx";

describe("Hero Component", () => {

    test("renders hero image", () => {
        render(
            <MemoryRouter>
                <Hero />
            </MemoryRouter>
        );
        const heroImage = screen.getByAltText(
            "Invest in stocks, mutual funds, ETFs and more"
        );

        expect(heroImage).toBeInTheDocument();

        expect(heroImage).toHaveAttribute(
            "src",
            "assets/homeHero.svg"
        );
    });
    test("renders signup button", () => {
        render(
            <MemoryRouter>
                <Hero />
            </MemoryRouter>
        )
        const signUpButton = screen.getByRole("link", { name: "Sign up for free" })
        expect(signUpButton).toBeInTheDocument();
        expect(signUpButton).toHaveAttribute("href", "/signup")
    })

});
