import React, { useState, useEffect } from 'react';
import './SafeZones.css';

export default function SafeZones() {
  const [activeTab, setActiveTab] = useState('streak');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [userStreaks, setUserStreaks] = useState([]);
  const [violations, setViolations] = useState([]);
  const [leaderboardBest, setLeaderboardBest] = useState([]);
  const [leaderboardWorst, setLeaderboardWorst] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(() => {
    let id = localStorage.getItem('userId');
    if (!id) {
      id = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', id);
    }
    return id;
  });

  // Get GPS location
  const getLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLatitude(lat);
          setLongitude(lng);

          // Reverse geocode to get location name
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const data = await response.json();
            const roadName =
              data.address?.road ||
              data.address?.street ||
              data.address?.suburb ||
              `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
            setLocation(roadName);
          } catch (err) {
            setLocation(`${lat.toFixed(3)}, ${lng.toFixed(3)}`);
          }
          setLoading(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLoading(false);
          alert('Enable location to auto-fill. Or type manually.');
        }
      );
    }
  };

  // Load streaks from localStorage
  const loadStreaks = () => {
    const data = JSON.parse(localStorage.getItem('safe_drives') || '[]');
    const userStreakData = data.filter((d) => d.user_id === userId);
    setUserStreaks(userStreakData);
    calculateLeaderboard();
  };

  // Load violations from localStorage
  const loadViolations = () => {
    const data = JSON.parse(localStorage.getItem('violations') || '[]');
    setViolations(data);
    calculateLeaderboard();
  };

  // Log safe drive
  const logSafeDrive = () => {
    if (!location.trim()) {
      alert('Enter or select a location');
      return;
    }

    const newDrive = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: userId,
      location_name: location,
      latitude: latitude || 0,
      longitude: longitude || 0,
      created_at: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem('safe_drives') || '[]');
    existing.push(newDrive);
    localStorage.setItem('safe_drives', JSON.stringify(existing));

    setLocation('');
    setLatitude(null);
    setLongitude(null);
    loadStreaks();
    alert('✓ Safe drive logged!');
  };

  // Report violation
  const reportViolation = (violationType) => {
    if (!location.trim()) {
      alert('Enter or select a location');
      return;
    }

    const newViolation = {
      id: Math.random().toString(36).substr(2, 9),
      location_name: location,
      violation_type: violationType,
      latitude: latitude || 0,
      longitude: longitude || 0,
      created_at: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem('violations') || '[]');
    existing.push(newViolation);
    localStorage.setItem('violations', JSON.stringify(existing));

    setLocation('');
    setLatitude(null);
    setLongitude(null);
    loadViolations();
    alert('✓ Violation reported!');
  };

  // Calculate leaderboard
  const calculateLeaderboard = () => {
    const allDrives = JSON.parse(localStorage.getItem('safe_drives') || '[]');
    const allViolations = JSON.parse(localStorage.getItem('violations') || '[]');

    // Best roads: count safe drives per location
    const drivesByLocation = {};
    allDrives.forEach((d) => {
      drivesByLocation[d.location_name] =
        (drivesByLocation[d.location_name] || 0) + 1;
    });

    const bestRoads = Object.entries(drivesByLocation)
      .map(([location, count]) => ({ location, count, type: 'safe' }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    setLeaderboardBest(bestRoads);

    // Worst roads: count violations per location
    const violationsByLocation = {};
    allViolations.forEach((v) => {
      violationsByLocation[v.location_name] =
        (violationsByLocation[v.location_name] || 0) + 1;
    });

    const worstRoads = Object.entries(violationsByLocation)
      .map(([location, count]) => ({ location, count, type: 'violations' }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    setLeaderboardWorst(worstRoads);
  };

  useEffect(() => {
    loadStreaks();
    loadViolations();
  }, []);

  // Calculate current streak
  const getCurrentStreak = () => {
    if (userStreaks.length === 0) return 0;
    const streaksByLocation = {};
    userStreaks.forEach((d) => {
      if (!streaksByLocation[d.location_name]) {
        streaksByLocation[d.location_name] = [];
      }
      streaksByLocation[d.location_name].push(new Date(d.created_at));
    });

    // Calculate streak for most recent location
    const mostRecentLocation = Object.keys(streaksByLocation).sort(
      (a, b) =>
        Math.max(...streaksByLocation[b].map((d) => d.getTime())) -
        Math.max(...streaksByLocation[a].map((d) => d.getTime()))
    )[0];

    if (!mostRecentLocation) return 0;

    const dates = streaksByLocation[mostRecentLocation].sort((a, b) => b - a);
    let streak = 1;
    for (let i = 0; i < dates.length - 1; i++) {
      const diff = (dates[i] - dates[i + 1]) / (1000 * 60 * 60 * 24);
      if (diff <= 1.5 && diff >= 0.5) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div className="safe-zones">
      {/* Header */}
      <div className="header">
        <h1>Safe Zones</h1>
        <p>Track safe driving by location</p>
      </div>

      {/* Ad Banner */}
      <div className="ad-banner">
        <small>Advertisement</small>
        <div className="ad-placeholder">Your ad here</div>
      </div>

      {/* Tab Navigation */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'streak' ? 'active' : ''}`}
          onClick={() => setActiveTab('streak')}
        >
          My Streak
        </button>
        <button
          className={`tab ${activeTab === 'violation' ? 'active' : ''}`}
          onClick={() => setActiveTab('violation')}
        >
          Report
        </button>
        <button
          className={`tab ${activeTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          Leaderboard
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Tab 1: My Streak */}
        {activeTab === 'streak' && (
          <div className="tab-pane">
            <div className="streak-card">
              <div className="streak-number">{getCurrentStreak()}</div>
              <div className="streak-label">Days Safe</div>
            </div>

            <div className="location-input">
              <input
                type="text"
                placeholder="Road name or location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <button onClick={getLocation} disabled={loading}>
                {loading ? '...' : '📍'}
              </button>
            </div>

            <button className="log-button" onClick={logSafeDrive}>
              ✓ I Drove Safely Today
            </button>

            <div className="my-drives">
              <h3>Your Recent Drives</h3>
              {userStreaks.slice(0, 5).map((drive) => (
                <div key={drive.id} className="drive-item">
                  <div className="drive-location">{drive.location_name}</div>
                  <div className="drive-date">
                    {new Date(drive.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
              {userStreaks.length === 0 && (
                <p className="empty">No drives logged yet</p>
              )}
            </div>

            {getCurrentStreak() > 0 && (
              <button className="share-button">
                Share Your Streak 📱
              </button>
            )}
          </div>
        )}

        {/* Tab 2: Report Violation */}
        {activeTab === 'violation' && (
          <div className="tab-pane">
            <div className="location-input">
              <input
                type="text"
                placeholder="Road name or location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <button onClick={getLocation} disabled={loading}>
                {loading ? '...' : '📍'}
              </button>
            </div>

            <h3>Violation Type</h3>
            <div className="violation-buttons">
              {[
                { label: 'No Helmet', emoji: '🪖' },
                { label: 'Phone Use', emoji: '📱' },
                { label: 'Rash Driving', emoji: '🏎️' },
                { label: 'Illegal Parking', emoji: '🚗' },
                { label: 'Red Light', emoji: '🚨' },
              ].map((v) => (
                <button
                  key={v.label}
                  className="violation-btn"
                  onClick={() => reportViolation(v.label)}
                >
                  {v.emoji} {v.label}
                </button>
              ))}
            </div>

            <div className="recent-violations">
              <h3>Recent Reports (All Users)</h3>
              {violations.slice(0, 8).map((v) => (
                <div key={v.id} className="violation-item">
                  <div className="violation-type">{v.violation_type}</div>
                  <div className="violation-location">{v.location_name}</div>
                </div>
              ))}
              {violations.length === 0 && (
                <p className="empty">No violations reported yet</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Leaderboard */}
        {activeTab === 'leaderboard' && (
          <div className="tab-pane">
            <div className="leaderboard-section">
              <h2>🏆 Safest Roads</h2>
              {leaderboardBest.length > 0 ? (
                <div className="leaderboard-list">
                  {leaderboardBest.map((road, idx) => (
                    <div key={idx} className="leaderboard-item">
                      <div className="rank">#{idx + 1}</div>
                      <div className="road-info">
                        <div className="road-name">{road.location}</div>
                        <div className="road-count">{road.count} safe drives</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty">No data yet</p>
              )}
            </div>

            <div className="leaderboard-section">
              <h2>⚠️ Roads with Most Violations</h2>
              {leaderboardWorst.length > 0 ? (
                <div className="leaderboard-list">
                  {leaderboardWorst.map((road, idx) => (
                    <div key={idx} className="leaderboard-item worst">
                      <div className="rank">#{idx + 1}</div>
                      <div className="road-info">
                        <div className="road-name">{road.location}</div>
                        <div className="road-count">{road.count} violations</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty">No data yet</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Ad */}
      <div className="ad-banner footer-ad">
        <small>Advertisement</small>
        <div className="ad-placeholder">Another ad slot</div>
      </div>
    </div>
  );
}
