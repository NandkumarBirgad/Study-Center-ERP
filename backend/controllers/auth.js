import Staff from '../models/Staff.js';
import Center from '../models/Center.js';

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (email && password) {
      return res.status(200).json({
        success: true,
        data: {
          token: 'mock-jwt-token-admin',
          user: { id: 'admin-123', name: 'Super Admin', email, role: 'ADMIN', permissions: ['ALL'] }
        }
      });
    }
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  } catch (error) { next(error); }
};

// ─── CENTER ADMIN LOGIN ────────────────────────────────────────────────────────
export const centerLogin = async (req, res, next) => {
  try {
    const { email, password, centerId } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    // For demo — accept any credentials but enrich with centerId if provided
    // In production replace this with real DB lookup + bcrypt compare
    const centerData = centerId ? await Center.findById(centerId) : null;

    return res.status(200).json({
      success: true,
      data: {
        token: `mock-jwt-center-${centerId || 'demo'}-${Date.now()}`,
        user: {
          id: `center-admin-${centerId || 'demo'}`,
          name: centerData ? `${centerData.name} Admin` : 'Center Admin',
          email,
          role: 'CENTER_ADMIN',
          centerId: centerId || null,
          centerName: centerData?.name || 'My Center',
        }
      }
    });
  } catch (error) { next(error); }
};

// ─── STUDENT LOGIN ─────────────────────────────────────────────────────────────
export const studentLogin = async (req, res, next) => {
  try {
    const { applicationId, password } = req.body;
    if (applicationId && password) {
      return res.status(200).json({
        success: true,
        data: {
          token: 'mock-jwt-token-student',
          user: { id: 'student-123', name: 'Student', role: 'STUDENT' }
        }
      });
    }
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  } catch (error) { next(error); }
};

// ─── VERIFY ─────────────────────────────────────────────────────────────────
export const verifyToken = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: 'No token' });
  // Mock verify — in prod use jwt.verify
  if (token.startsWith('mock-jwt-token-admin')) {
    return res.json({ success: true, data: { type: 'admin', user: { id: 'admin-123', name: 'Super Admin', role: 'ADMIN' } } });
  }
  if (token.startsWith('mock-jwt-center')) {
    const parts = token.split('-');
    const centerId = parts[3] && parts[3] !== 'null' && parts[3] !== 'undefined' ? parts[3] : null;
    const centerData = centerId ? await Center.findById(centerId) : null;
    return res.json({
      success: true,
      data: {
        type: 'admin',
        user: {
          id: `center-admin-${centerId || 'demo'}`,
          name: centerData ? `${centerData.name} Admin` : 'Center Admin',
          role: 'CENTER_ADMIN',
          centerId: centerId,
          centerName: centerData?.name || 'My Center'
        }
      }
    });
  }
  res.status(401).json({ success: false, error: 'Invalid token' });
};
