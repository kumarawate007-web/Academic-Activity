const STORAGE_KEY = 'sbpatil-hod-portal';

const initialState = {
  isLoggedIn: false,
  hodProfile: {
    fullName: 'Dr. A. Sharma',
    department: 'Pharmaceutics',
    contact: '+91 98765 43210',
    email: 'hod.pharmaceutics@sbpatil.edu'
  },
  faculty: [
    { id: 1, name: 'Prof. N. Bhosale', userId: 'FAC-101', credential: 'P@ssw0rd1', activity: 'Theory Delivery', progress: 78 },
    { id: 2, name: 'Dr. S. Kulkarni', userId: 'FAC-102', credential: 'P@ssw0rd2', activity: 'Practical Supervision', progress: 64 },
    { id: 3, name: 'Ms. P. Jadhav', userId: 'FAC-103', credential: 'P@ssw0rd3', activity: 'Mentoring Sessions', progress: 86 }
  ],
  students: [
    { rollNo: 'BPH-101', name: 'Aniket Deshmukh', theoryAttendance: true, practicalAttendance: false, mentoringAttendance: true, theoryMarks: 18, practicalMarks: 19, sessionalMarks: 17 },
    { rollNo: 'BPH-102', name: 'Riya Patil', theoryAttendance: true, practicalAttendance: true, mentoringAttendance: false, theoryMarks: 20, practicalMarks: 18, sessionalMarks: 19 },
    { rollNo: 'BPH-103', name: 'Sneha Pawar', theoryAttendance: false, practicalAttendance: true, mentoringAttendance: true, theoryMarks: 16, practicalMarks: 17, sessionalMarks: 18 },
    { rollNo: 'BPH-104', name: 'Omkar More', theoryAttendance: true, practicalAttendance: true, mentoringAttendance: true, theoryMarks: 19, practicalMarks: 20, sessionalMarks: 20 }
  ]
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : initialState;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function maskValue(value) {
  if (!value) return '••••••';
  return `${value.slice(0, 2)}••••${value.slice(-2)}`;
}

function getState() {
  return loadState();
}

function renderOverview(state) {
  document.getElementById('facultyCount').textContent = state.faculty.length;
  document.getElementById('activityCount').textContent = state.faculty.filter((f) => f.activity).length;

  const totalAttendanceChecks = state.students.length * 3;
  const presentChecks = state.students.reduce((acc, student) => {
    return acc + Number(student.theoryAttendance) + Number(student.practicalAttendance) + Number(student.mentoringAttendance);
  }, 0);
  const coverage = totalAttendanceChecks ? Math.round((presentChecks / totalAttendanceChecks) * 100) : 0;
  document.getElementById('attendanceCoverage').textContent = `${coverage}%`;

  const average = state.students.length
    ? Math.round(
        state.students.reduce((acc, student) => acc + (student.theoryMarks + student.practicalMarks + student.sessionalMarks) / 3, 0) / state.students.length
      )
    : 0;
  document.getElementById('averageMarks').textContent = `${average}%`;
}

function renderProfile(state) {
  document.getElementById('profileName').textContent = state.hodProfile.fullName;
  document.getElementById('profileRole').textContent = `Head of Department, ${state.hodProfile.department}`;
  document.getElementById('profileFullName').value = state.hodProfile.fullName;
  document.getElementById('profileDepartment').value = state.hodProfile.department;
  document.getElementById('profileContact').value = state.hodProfile.contact;
  document.getElementById('profileEmail').value = state.hodProfile.email;
}

function renderFacultyTable(state) {
  const tbody = document.getElementById('facultyTableBody');
  tbody.innerHTML = '';

  state.faculty.forEach((faculty) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${faculty.name}</td>
      <td>${maskValue(faculty.userId)}</td>
      <td>${maskValue(faculty.credential)}</td>
      <td><select class="activity-select" data-id="${faculty.id}">
        <option ${faculty.activity === 'Theory Delivery' ? 'selected' : ''}>Theory Delivery</option>
        <option ${faculty.activity === 'Practical Supervision' ? 'selected' : ''}>Practical Supervision</option>
        <option ${faculty.activity === 'Mentoring Sessions' ? 'selected' : ''}>Mentoring Sessions</option>
        <option ${faculty.activity === 'Exam Preparation' ? 'selected' : ''}>Exam Preparation</option>
      </select></td>
      <td><span class="progress-pill">${faculty.progress}%</span></td>
      <td><button class="secondary small" data-action="progress" data-id="${faculty.id}">Advance</button></td>
    `;
    tbody.appendChild(row);
  });

  tbody.querySelectorAll('.activity-select').forEach((select) => {
    select.addEventListener('change', (event) => {
      const id = Number(event.target.dataset.id);
      const state = getState();
      const faculty = state.faculty.find((item) => item.id === id);
      if (faculty) {
        faculty.activity = event.target.value;
        saveState(state);
        renderOverview(state);
        renderFacultyTable(state);
      }
    });
  });

  tbody.querySelectorAll('[data-action="progress"]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.id);
      const state = getState();
      const faculty = state.faculty.find((item) => item.id === id);
      if (faculty) {
        faculty.progress = Math.min(faculty.progress + 10, 100);
        saveState(state);
        renderOverview(state);
        renderFacultyTable(state);
      }
    });
  });
}

function renderAttendanceTable(state) {
  const tbody = document.getElementById('attendanceTableBody');
  tbody.innerHTML = '';

  state.students.forEach((student) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${student.rollNo}</td>
      <td>${student.name}</td>
      <td><input type="checkbox" data-field="theoryAttendance" data-roll="${student.rollNo}" ${student.theoryAttendance ? 'checked' : ''} /></td>
      <td><input type="checkbox" data-field="practicalAttendance" data-roll="${student.rollNo}" ${student.practicalAttendance ? 'checked' : ''} /></td>
      <td><input type="checkbox" data-field="mentoringAttendance" data-roll="${student.rollNo}" ${student.mentoringAttendance ? 'checked' : ''} /></td>
    `;
    tbody.appendChild(row);
  });

  tbody.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.addEventListener('change', (event) => {
      const state = getState();
      const student = state.students.find((item) => item.rollNo === event.target.dataset.roll);
      if (student) {
        student[event.target.dataset.field] = event.target.checked;
        saveState(state);
        renderOverview(state);
      }
    });
  });
}

function renderMarksTable(state) {
  const tbody = document.getElementById('marksTableBody');
  tbody.innerHTML = '';

  state.students.forEach((student) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${student.rollNo}</td>
      <td>${student.name}</td>
      <td><input type="number" min="0" max="20" value="${student.theoryMarks}" data-roll="${student.rollNo}" data-field="theoryMarks" /></td>
      <td><input type="number" min="0" max="20" value="${student.practicalMarks}" data-roll="${student.rollNo}" data-field="practicalMarks" /></td>
      <td><input type="number" min="0" max="20" value="${student.sessionalMarks}" data-roll="${student.rollNo}" data-field="sessionalMarks" /></td>
    `;
    tbody.appendChild(row);
  });

  tbody.querySelectorAll('input[type="number"]').forEach((input) => {
    input.addEventListener('change', (event) => {
      const state = getState();
      const student = state.students.find((item) => item.rollNo === event.target.dataset.roll);
      if (student) {
        student[event.target.dataset.field] = Number(event.target.value);
        saveState(state);
        renderOverview(state);
      }
    });
  });
}

function bindEvents(state) {
  document.getElementById('loginForm').addEventListener('submit', (event) => {
    event.preventDefault();
    state.isLoggedIn = true;
    saveState(state);
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    renderAll();
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    const state = getState();
    state.isLoggedIn = false;
    saveState(state);
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('loginScreen').classList.remove('hidden');
  });

  document.getElementById('saveProfileBtn').addEventListener('click', (event) => {
    event.preventDefault();
    const state = getState();
    state.hodProfile = {
      fullName: document.getElementById('profileFullName').value,
      department: document.getElementById('profileDepartment').value,
      contact: document.getElementById('profileContact').value,
      email: document.getElementById('profileEmail').value
    };
    saveState(state);
    renderProfile(state);
    renderOverview(state);
    alert('HOD profile updated successfully.');
  });

  document.getElementById('markAllBtn').addEventListener('click', () => {
    const state = getState();
    state.students.forEach((student) => {
      student.theoryAttendance = true;
      student.practicalAttendance = true;
      student.mentoringAttendance = true;
    });
    saveState(state);
    renderAttendanceTable(state);
    renderOverview(state);
  });

  document.getElementById('classFilter').addEventListener('change', () => {
    const state = getState();
    const selectedClass = document.getElementById('classFilter').value;
    document.getElementById('importOutput').textContent = `Current focus: ${selectedClass}`;
    renderAll(state);
  });

  document.getElementById('importFile').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const output = document.getElementById('importOutput');
    output.textContent = `Reading ${file.name}...`;

    try {
      if (file.name.endsWith('.csv')) {
        const text = await file.text();
        const rows = parseCsv(text);
        updateStateFromRows(rows);
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        updateStateFromRows(rows);
      }
      output.textContent = 'Imported successfully. Attendance and marks updated.';
      renderAll(getState());
    } catch (error) {
      output.textContent = `Import failed: ${error.message}`;
    }
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    const state = getState();
    const csv = [
      ['rollNo', 'studentName', 'theoryAttendance', 'practicalAttendance', 'mentoringAttendance', 'theoryMarks', 'practicalMarks', 'sessionalMarks'].join(','),
      ...state.students.map((student) => [student.rollNo, student.name, student.theoryAttendance, student.practicalAttendance, student.mentoringAttendance, student.theoryMarks, student.practicalMarks, student.sessionalMarks].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'student-data-export.csv';
    link.click();
  });
}

function parseCsv(text) {
  return text
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split(','));
}

function updateStateFromRows(rows) {
  const state = getState();
  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.map((header) => header.trim().toLowerCase());
  const studentIndex = headers.indexOf('studentname');
  const rollIndex = headers.indexOf('rollno');
  const theoryAttendanceIndex = headers.indexOf('theoryattendance');
  const practicalAttendanceIndex = headers.indexOf('practicalattendance');
  const mentoringAttendanceIndex = headers.indexOf('mentoringattendance');
  const theoryMarksIndex = headers.indexOf('theorymarks');
  const practicalMarksIndex = headers.indexOf('practicalmarks');
  const sessionalMarksIndex = headers.indexOf('sessionalmarks');

  dataRows.forEach((dataRow) => {
    const rollNo = dataRow[rollIndex] || '';
    const student = state.students.find((item) => item.rollNo === rollNo);
    if (!student) return;

    student.name = dataRow[studentIndex] || student.name;
    student.theoryAttendance = dataRow[theoryAttendanceIndex] === 'true' || dataRow[theoryAttendanceIndex] === '1' || dataRow[theoryAttendanceIndex] === 'present';
    student.practicalAttendance = dataRow[practicalAttendanceIndex] === 'true' || dataRow[practicalAttendanceIndex] === '1' || dataRow[practicalAttendanceIndex] === 'present';
    student.mentoringAttendance = dataRow[mentoringAttendanceIndex] === 'true' || dataRow[mentoringAttendanceIndex] === '1' || dataRow[mentoringAttendanceIndex] === 'present';
    student.theoryMarks = Number(dataRow[theoryMarksIndex] || student.theoryMarks);
    student.practicalMarks = Number(dataRow[practicalMarksIndex] || student.practicalMarks);
    student.sessionalMarks = Number(dataRow[sessionalMarksIndex] || student.sessionalMarks);
  });

  saveState(state);
}

function renderAll(state = getState()) {
  renderOverview(state);
  renderProfile(state);
  renderFacultyTable(state);
  renderAttendanceTable(state);
  renderMarksTable(state);
}

function init() {
  const state = getState();
  bindEvents(state);
  if (state.isLoggedIn) {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
  }
  renderAll(state);
}

init();
