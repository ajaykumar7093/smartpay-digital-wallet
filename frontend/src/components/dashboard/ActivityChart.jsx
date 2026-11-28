import React from 'react';

const ActivityChart = ({ activities = [] }) => {
  if (!activities || activities.length === 0) {
    return (
      <div className="card" style={{ height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No recent activity to display.</p>
      </div>
    );
  }

  // Find max value for scaling SVG bars
  const maxVal = Math.max(
    ...activities.flatMap((a) => [Number(a.incoming || 0), Number(a.outgoing || 0)]),
    100
  );

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>Wallet Cash Flow</h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Incoming vs Outgoing transfers (Last 7 Days)</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#10b981' }} />
            <span style={{ color: '#475569' }}>Received</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#2563eb' }} />
            <span style={{ color: '#475569' }}>Sent</span>
          </div>
        </div>
      </div>

      {/* SVG Chart Visualization */}
      <div style={{ flex: 1, minHeight: '200px', display: 'flex', alignItems: 'flex-end', gap: '1.25rem', padding: '1rem 0' }}>
        {activities.map((act, index) => {
          const inHeight = Math.max((Number(act.incoming || 0) / maxVal) * 160, 4);
          const outHeight = Math.max((Number(act.outgoing || 0) / maxVal) * 160, 4);

          return (
            <div
              key={index}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                height: '100%',
                justifyContent: 'flex-end',
              }}
            >
              {/* Bars Pair */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', width: '100%', justifyContent: 'center' }}>
                {/* Incoming Bar */}
                <div
                  title={`Received: $${Number(act.incoming || 0).toFixed(2)}`}
                  style={{
                    width: '14px',
                    height: `${inHeight}px`,
                    backgroundColor: '#10b981',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.4s ease',
                  }}
                />
                {/* Outgoing Bar */}
                <div
                  title={`Sent: $${Number(act.outgoing || 0).toFixed(2)}`}
                  style={{
                    width: '14px',
                    height: `${outHeight}px`,
                    backgroundColor: '#2563eb',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.4s ease',
                  }}
                />
              </div>

              {/* Date Label */}
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>
                {act.date}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityChart;

