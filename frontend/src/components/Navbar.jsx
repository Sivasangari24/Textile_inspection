import React, { useState, useEffect } from 'react';
import { Menu, Bell, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Navbar = ({ onToggleSidebar, title = 'Dashboard' }) => {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const fetchRecentAlerts = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.data?.success && res.data.data?.recentActivities) {
          const mapped = res.data.data.recentActivities.slice(0, 4).map((act, idx) => {
            const isApproved = act.status === 'Pass' || act.status === 'Approved' || act.status === 'Completed';
            const isRejected = act.status === 'Fail' || act.status === 'Rejected';
            return {
              id: act.id || idx,
              type: isApproved ? 'success' : isRejected ? 'danger' : 'warning',
              title: act.title,
              time: act.date ? new Date(act.date).toLocaleDateString() : '',
              desc: act.subtitle,
            };
          });
          setAlerts(mapped);
        }
      } catch (err) {
        // Silently ignore if token is not yet valid or offline
      }
    };
    fetchRecentAlerts();
  }, [title]);

  return (
    <header
      className="qms-header"
      style={{
        height: '70px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      }}
    >
      {/* Left: Mobile Toggle & Page Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onToggleSidebar}
          style={{
            background: 'none',
            border: '1px solid #e2e8f0',
            color: '#1e293b',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          className="mobile-menu-btn"
          aria-label="Toggle Navigation"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1
            style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#0f172a',
              letterSpacing: '-0.02em',
              margin: 0,
            }}
          >
            {title}
          </h1>
          <div
            style={{
              fontSize: '11px',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span style={{ color: '#6366f1' }}>Mill Quality Assurance</span>
            <span>/</span>
            <span>Live MongoDB Telemetry</span>
          </div>
        </div>
      </div>

      {/* Right Controls: Notifications & User Details */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            backgroundColor: '#f1f5f9',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600',
            color: '#334155',
          }}
          className="desktop-only"
        >
          <Shield size={15} color="#4f46e5" />
          <span>ISO 9001 / ASTM D5430 Standard</span>
        </div>

        {/* Notifications Dropdown Toggle */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              backgroundColor: showNotifications ? '#ede9fe' : '#ffffff',
              color: showNotifications ? '#6366f1' : '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              transition: 'all 0.2s ease',
            }}
            title="Recent Activity Alerts"
          >
            <Bell size={18} />
            {alerts.length > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  border: '2px solid #ffffff',
                }}
              />
            )}
          </button>

          {showNotifications && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '48px',
                width: '320px',
                backgroundColor: '#ffffff',
                borderRadius: '14px',
                boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.1)',
                border: '1px solid #e2e8f0',
                padding: '16px',
                zIndex: 100,
                animation: 'fadeIn 0.2s ease',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #f1f5f9',
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '14px', color: '#0f172a' }}>
                  Recent Activity Alerts
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    backgroundColor: '#ede9fe',
                    color: '#6366f1',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                  }}
                >
                  {alerts.length} Live
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {alerts.length > 0 ? (
                  alerts.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        backgroundColor: '#f8fafc',
                        borderLeft: `3px solid ${
                          n.type === 'success'
                            ? '#10b981'
                            : n.type === 'warning'
                            ? '#f59e0b'
                            : '#ef4444'
                        }`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#1e293b',
                        }}
                      >
                        <span>{n.title}</span>
                        <span style={{ fontSize: '10px', color: '#94a3b8' }}>{n.time}</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                        {n.desc}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', padding: '12px' }}>
                    No recent activity recorded.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '4px 6px 4px 12px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
          }}
        >
          <div style={{ textAlign: 'right' }} className="desktop-only">
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', lineHeight: 1.2 }}>
              {user?.name || 'Officer'}
            </div>
            <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: '600' }}>
              {user?.role || 'Inspector'}
            </div>
          </div>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700',
              fontSize: '14px',
              boxShadow: '0 2px 5px rgba(79, 70, 229, 0.3)',
            }}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
