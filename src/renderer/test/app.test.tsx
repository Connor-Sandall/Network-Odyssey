import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import App from "../App"

describe("App", () => {
  it("renders title", async () => {
    global.fetch = (async () => ({ json: async () => [] })) as typeof fetch
    render(<App />)
    expect(await screen.findByText("Network Odyssey")).toBeTruthy()
  })
})
