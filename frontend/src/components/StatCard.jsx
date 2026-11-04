import React from 'react';

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  trend = null,
  trendType = 'positive',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          cardBg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
          textColor: '#ffffff',
          subColor: '#c7d2fe',
          iconBg: 'rgba(255, 255, 255, 0.12)',
          iconColor: '#a5b4fc',
          border: '1px solid rgba(129, 140, 248, 0.3)',
        };
      case 'success':
        return {
          cardBg: '#ffffff',
          textColor: '#065f46',
          subColor: '#059669',
          iconBg: '#ecfdf5',
          iconColor: '#10b981',
          border: '1px solid #a7f3d0',
        };
      case 'danger':
        return {
          cardBg: '#ffffff',
          textColor: '#991b1b',
          subColor: '#dc2626',
          iconBg: '#fef2f2',
          iconColor: '#ef4444',
          border: '1px solid #fecaca',
        };
      case 'lavender':
        return {
          cardBg: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
          textColor: '#3730a3',
          subColor: '#4f46e5',
          iconBg: '#ffffff',
          iconColor: '#6366f1',
          border: '1px solid #ddd6fe',
        };
      default:
        return {
          cardBg: '#ffffff',
          textColor: '#0f172a',
          subColor: '#64748b',
          iconBg: '#f1f5f9',
          iconColor: '#475569',
          border: '1px solid #e2e8f0',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      style={{
        background: styles.cardBg,
        border: styles.border,
        borderRadius: '16px',
        padding: '22px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      className="stat-card"
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div
            style={{
              fontSize: '13px',
              fontWeight: '600',
              color: styles.subColor,
              marginBottom: '6px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: '800',
              color: styles.textColor,
              fontFamily: "'Space Grotesk', sans-serif",
              lineHeight: 1.1,
            }}
          >
            {value}
          </div>
        </div>

        {Icon && (
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: styles.iconBg,
              color: styles.iconColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={24} />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: styles.subColor,
          }}
        >
          {trend && (
            <span
              style={{
                fontWeight: '700',
                color: trendType === 'positive' ? '#10b981' : '#ef4444',
                backgroundColor: trendType === 'positive' ? '#ecfdf5' : '#fef2f2',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              {trend}
            </span>
          )}
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;

