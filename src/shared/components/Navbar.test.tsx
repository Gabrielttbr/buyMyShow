import { render, screen } from "@testing-library/react";
import { Navbar } from "@/shared/components/Navbar";

describe("Navbar", () => {
  it("renderiza o nome BuyMyShow e o ícone do carrinho", () => {
    render(<Navbar />);

    expect(screen.getByText("BuyMyShow")).toBeInTheDocument();
    expect(screen.getByLabelText("Carrinho de compras")).toBeInTheDocument();
  });
});
