import { db, collection, addDoc, getDocs, query, where, updateDoc, doc } from './firebase.js';

/* ----------------- Visitor Submission ----------------- */
export async function submitVisitorForm(formData) {
  const visitorData = {
    fullName: formData.get('fullName'),
    phone: formData.get('phone'),
    email: formData.get('email') || '',
    firstTime: formData.get('firstTime'),
    wantsVisit: formData.get('wantsVisit'),
    isStudent: formData.get('isStudent'),
    service: formData.get('service'),
    prayerRequest: formData.get('prayerRequest') || '',
    timestamp: new Date(),
    assignedLeader: null
  };

  try {
    // 1️⃣ Save visitor in Firestore
    const docRef = await addDoc(collection(db, 'visitors'), visitorData);

    // 2️⃣ Assign a leader automatically
    const leadersSnapshot = await getDocs(collection(db, 'leaders'));
    const leaders = leadersSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    if (leaders.length > 0) {
      const assignedLeader = leaders[Math.floor(Math.random() * leaders.length)];
      visitorData.assignedLeader = assignedLeader.id;

      // Update visitor with leader assignment
      await updateDoc(doc(db, 'visitors', docRef.id), { assignedLeader: assignedLeader.id });

      // Send WhatsApp to leader
      await fetch('https://YOUR_CLOUD_FUNCTION_URL/sendLeaderWhatsApp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaderPhone: assignedLeader.phone,
          visitorName: visitorData.fullName,
          visitorPhone: visitorData.phone
        })
      });
    }

    // 3️⃣ Send WhatsApp to visitor
    await fetch('https://YOUR_CLOUD_FUNCTION_URL/sendVisitorWhatsApp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorName: visitorData.fullName,
        visitorPhone: visitorData.phone
      })
    });

    // Redirect to thank-you page
    window.location.href = 'thank-you.html';
  } catch (err) {
    console.error('Error submitting visitor:', err);
    alert('Submission failed. Please try again.');
  }
}

/* ----------------- Leader Login ----------------- */
export async function loginLeader(email, password) {
  try {
    const q = query(collection(db, 'leaders'), where('email', '==', email), where('password', '==', password));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      localStorage.setItem('leaderId', snapshot.docs[0].id);
      window.location.href = 'leader-dashboard.html';
    } else {
      alert('Invalid credentials');
    }
  } catch (err) {
    console.error('Leader login error:', err);
    alert('Login failed');
  }
}

/* ----------------- Admin Login ----------------- */
export async function loginAdmin(email, password) {
  try {
    const q = query(collection(db, 'admins'), where('email', '==', email), where('password', '==', password));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      localStorage.setItem('adminId', snapshot.docs[0].id);
      window.location.href = 'admin-dashboard.html';
    } else {
      alert('Invalid admin credentials');
    }
  } catch (err) {
    console.error('Admin login error:', err);
    alert('Login failed');
  }
}

/* ----------------- Leader Dashboard ----------------- */
export async function loadLeaderDashboard() {
  const leaderId = localStorage.getItem('leaderId');
  if (!leaderId) {
    window.location.href = 'leader-login.html';
    return;
  }

  const visitorsSnapshot = await getDocs(collection(db, 'visitors'));
  const assignedVisitors = visitorsSnapshot.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(v => v.assignedLeader === leaderId);

  const dashboard = document.getElementById('leaderDashboard');
  dashboard.innerHTML = '';

  if (assignedVisitors.length === 0) {
    dashboard.innerHTML = '<p>No visitors assigned yet.</p>';
    return;
  }

  assignedVisitors.forEach(visitor => {
    const div = document.createElement('div');
    div.className = 'visitor-card';
    div.innerHTML = `
      <h3>${visitor.fullName}</h3>
      <p>Phone: ${visitor.phone}</p>
      <p>Service: ${visitor.service}</p>
      <p>Follow-up Status: ${visitor.followUpStatus || 'Pending'}</p>
      <button onclick="submitFollowup('${visitor.id}')">Update Follow-up</button>
    `;
    dashboard.appendChild(div);
  });
}

/* ----------------- Submit Follow-up ----------------- */
export async function submitFollowup(visitorId) {
  const status = prompt('Enter status (Good/Bad):', 'Good');
  const willReturn = confirm('Will the visitor come next Sunday? OK = Yes, Cancel = No');

  try {
    await updateDoc(doc(db, 'visitors', visitorId), {
      followUpStatus: status,
      willReturn: willReturn,
      followUpDate: new Date()
    });

    // Send WhatsApp follow-up notification
    const visitorSnapshot = await getDocs(doc(db, 'visitors', visitorId));
    if (!visitorSnapshot.empty) {
      const visitor = visitorSnapshot.data();
      await fetch('https://YOUR_CLOUD_FUNCTION_URL/sendVisitorFollowupWhatsApp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorPhone: visitor.phone,
          message: `Hi ${visitor.fullName}, your follow-up status has been updated. Thank you for connecting with us!`
        })
      });
    }

    alert('Follow-up updated!');
    loadLeaderDashboard();
  } catch (err) {
    console.error('Error updating follow-up:', err);
    alert('Update failed');
  }
}

/* ----------------- Admin Dashboard ----------------- */
export async function loadAdminDashboard() {
  const dashboard = document.getElementById('adminDashboard');
  dashboard.innerHTML = '<p>Loading analytics...</p>';

  const visitorsSnapshot = await getDocs(collection(db, 'visitors'));
  const visitors = visitorsSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

  const totalVisitors = visitors.length;
  const returningVisitors = visitors.filter(v => v.willReturn).length;
  const pendingFollowups = visitors.filter(v => !v.followUpStatus).length;

  // Analytics data
  const retentionData = visitors.reduce((acc, v) => {
    if (v.willReturn) acc.retained++;
    else acc.notRetained++;
    return acc;
  }, { retained: 0, notRetained: 0 });

  const dashboardHTML = `
    <h2>Visitor Analytics</h2>
    <p>Total Visitors: ${totalVisitors}</p>
    <p>Returning Visitors: ${returningVisitors}</p>
    <p>Pending Follow-ups: ${pendingFollowups}</p>
    <p>Retained: ${retentionData.retained}</p>
    <p>Not Retained: ${retentionData.notRetained}</p>
  `;

  dashboard.innerHTML = dashboardHTML;

  // Optional: update analytics charts
  if (window.updateAnalyticsCharts) window.updateAnalyticsCharts(visitors);
}

/* ----------------- Logout ----------------- */
export function logout(role) {
  if (role === 'admin') localStorage.removeItem('adminId');
  if (role === 'leader') localStorage.removeItem('leaderId');
  window.location.href = `${role}-login.html`;
}
