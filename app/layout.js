import './globals.css';

export const metadata = {
  title: {
    default: 'ModelHop',
    template: '%s — ModelHop',
  },
  description: 'Multi-account LLM proxy with automatic rate-limit rotation and pluggable layers.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
