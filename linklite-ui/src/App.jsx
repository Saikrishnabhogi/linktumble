import { useState } from 'react';
import Header, { ChainLogo } from './components/Header';
import UrlShortener from './components/UrlShortener';
import RecentLinks from './components/RecentLinks';
import './App.css';

const VIEWS = {
  HOME: 'home',
  LINKS: 'links',
  ABOUT: 'about',
};

export default function App() {
  const [view, setView] = useState(VIEWS.HOME);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleShortenSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="app">
      <Header activeView={view} onChangeView={setView} />
      <main className="page">
        <div className="container">
          {view === VIEWS.HOME && (
            <section className="home">
              <UrlShortener onShortenSuccess={handleShortenSuccess} />
              <RecentLinks refresh={refreshKey} />
            </section>
          )}
          {view === VIEWS.LINKS && <RecentLinks refresh={refreshKey} />}
          {view === VIEWS.ABOUT && <AboutView />}
        </div>
      </main>
    </div>
  );
}

function AboutView() {
  return (
    <section className="about">
      <div className="about-card card">
        <div className="about-header">
          <ChainLogo />
          <div>
            <h2>About LinkTumble</h2>
            <p className="about-tagline">Shorten. Share. Track.</p>
          </div>
        </div>

        <p>
          LinkTumble is a URL-shortening and link-management product that turns
          long links into short, memorable URLs you can share anywhere.
        </p>

        <h3 className="about-section-title">What LinkTumble does</h3>
        <div className="about-features">
          <div className="about-feature">
            <h4>URL shortening</h4>
            <p>Convert any long link into a short URL in seconds.</p>
          </div>
          <div className="about-feature">
            <h4>Custom short links</h4>
            <p>Choose your own short code for branded, memorable links.</p>
          </div>
          <div className="about-feature">
            <h4>Click tracking</h4>
            <p>See how many times each of your links has been clicked.</p>
          </div>
          <div className="about-feature">
            <h4>QR code generation</h4>
            <p>Generate a QR code for every short link to share offline.</p>
          </div>
          <div className="about-feature">
            <h4>Link management</h4>
            <p>View, copy, and organize all your shortened links in one place.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
