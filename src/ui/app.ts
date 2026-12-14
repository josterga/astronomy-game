export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <main class="shell">
      <h1>Noctle</h1>
      <p>A nightly star hop.</p>
    </main>
  `;
}
