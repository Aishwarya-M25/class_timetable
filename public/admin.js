checkAuth();

let currentSemester = '';

function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    
    document.getElementById(section + 'Section').classList.add('active');
    event.target.classList.add('active');
    
    if (section === 'semester') {
        loadAllSemesters();
        loadExistingSemesters();
    }
    if (section === 'courses') loadCourses();
    if (section === 'labs') loadLabs();
    if (section === 'faculty') loadFaculty();
    if (section === 'rooms') loadRooms();
    if (section === 'generate') loadSemesterDropdown();
    if (section === 'leaves') loadLeaveRequests();
}

async function loadSemesterDropdown() {
    // Just call loadAllSemesters which handles both dropdowns
    await loadAllSemesters();
}

async function loadAllSemesters() {
    try {
        const response = await fetch('/api/admin/all-semesters', {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const semesters = await response.json();
            console.log('Loaded semesters:', semesters);
            
            // Populate generate timetable dropdown
            const generateDropdown = document.getElementById('generateSemester');
            if (generateDropdown) {
                generateDropdown.innerHTML = '<option value="">-- Select Semester --</option>';
                semesters.forEach(sem => {
                    generateDropdown.innerHTML += `<option value="${sem.semester}">${sem.semester}</option>`;
                });
                console.log('Generate timetable dropdown populated with', semesters.length, 'semesters');
            }
        }
    } catch (error) {
        console.error('Error loading semesters:', error);
    }
}

// Load semester config when semester name is entered
document.getElementById('semester').addEventListener('blur', async function() {
    const semester = this.value.trim();
    if (!semester) return;
    
    try {
        const response = await fetch(`/api/admin/semester-config/${semester}`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const config = await response.json();
            if (config) {
                document.getElementById('totalStudents').value = config.totalStudents;
                document.getElementById('sections').value = config.sections;
                document.getElementById('startTime').value = config.startTime;
                document.getElementById('endTime').value = config.endTime;
                
                const msg = document.getElementById('semesterMessage');
                msg.className = 'message success';
                msg.textContent = `Loaded existing configuration for ${config.semester}`;
            }
        }
    } catch (error) {
        console.error('Error loading semester config:', error);
    }
});

async function loadExistingSemesters() {
    try {
        const response = await fetch('/api/admin/all-semesters', {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const semesters = await response.json();
            const list = document.getElementById('existingSemesters');
            
            if (semesters.length === 0) {
                list.innerHTML = '<h3>Configured Semesters</h3><p style="color: #666;">No semesters configured yet.</p>';
            } else {
                list.innerHTML = '<h3>Configured Semesters (' + semesters.length + ')</h3>';
                semesters.forEach(sem => {
                    list.innerHTML += `
                        <div class="list-item">
                            <div>
                                <strong>${sem.semester}</strong>
                            </div>
                        </div>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error loading semesters:', error);
    }
}

document.getElementById('semesterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        semester: document.getElementById('semester').value,
        totalStudents: document.getElementById('totalStudents').value,
        sections: document.getElementById('sections').value,
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value
    };
    
    try {
        const response = await fetch('/api/admin/semester-config', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        const msg = document.getElementById('semesterMessage');
        msg.className = 'message success';
        msg.textContent = result.message;
        currentSemester = data.semester;
        localStorage.setItem('lastSemester', data.semester);
        
        // Reload semester dropdowns
        loadAllSemesters();
        loadExistingSemesters();
    } catch (error) {
        document.getElementById('semesterMessage').className = 'message error';
        document.getElementById('semesterMessage').textContent = 'Error saving configuration';
    }
});

document.getElementById('courseSemester').addEventListener('blur', loadCourses);

document.getElementById('courseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const editId = form.getAttribute('data-edit-id');
    
    const data = {
        semester: document.getElementById('courseSemester').value,
        courseCode: document.getElementById('courseCode').value,
        courseName: document.getElementById('courseName').value,
        hoursPerWeek: document.getElementById('hoursPerWeek').value,
        facultyId: document.getElementById('courseFaculty').value || null
    };
    
    try {
        let response;
        if (editId) {
            response = await fetch(`/api/admin/courses/${editId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch('/api/admin/courses', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        const msg = document.getElementById('courseMessage');
        msg.className = 'message success';
        msg.textContent = result.message;
        
        document.getElementById('courseCode').value = '';
        document.getElementById('courseName').value = '';
        document.getElementById('hoursPerWeek').value = '';
        document.getElementById('courseFaculty').value = '';
        
        form.removeAttribute('data-edit-id');
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Add Course';
        submitBtn.className = 'btn btn-primary';
        
        loadCourses();
    } catch (error) {
        document.getElementById('courseMessage').className = 'message error';
        document.getElementById('courseMessage').textContent = 'Error saving course';
    }
});

document.getElementById('labSemester').addEventListener('blur', loadLabs);

document.getElementById('labForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const editId = form.getAttribute('data-edit-id');
    
    const data = {
        semester: document.getElementById('labSemester').value,
        labCode: document.getElementById('labCode').value,
        labName: document.getElementById('labName').value,
        hoursPerSession: document.getElementById('hoursPerSession').value,
        hoursPerWeek: document.getElementById('labHoursPerWeek').value,
        facultyId: document.getElementById('labFaculty').value || null
    };
    
    try {
        let response;
        if (editId) {
            response = await fetch(`/api/admin/lab-courses/${editId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch('/api/admin/lab-courses', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        const msg = document.getElementById('labMessage');
        msg.className = 'message success';
        msg.textContent = result.message;
        
        document.getElementById('labCode').value = '';
        document.getElementById('labName').value = '';
        document.getElementById('hoursPerSession').value = '';
        document.getElementById('labHoursPerWeek').value = '';
        document.getElementById('labFaculty').value = '';
        
        form.removeAttribute('data-edit-id');
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Add Lab';
        submitBtn.className = 'btn btn-primary';
        
        loadLabs();
    } catch (error) {
        document.getElementById('labMessage').className = 'message error';
        document.getElementById('labMessage').textContent = 'Error saving lab';
    }
});

document.getElementById('roomSemester').addEventListener('blur', loadRooms);

document.getElementById('roomForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const editId = form.getAttribute('data-edit-id');
    
    const data = {
        semester: document.getElementById('roomSemester').value,
        roomNumber: document.getElementById('roomNumber').value,
        roomType: document.getElementById('roomType').value,
        capacity: document.getElementById('roomCapacity').value
    };
    
    try {
        let response;
        if (editId) {
            response = await fetch(`/api/admin/rooms/${editId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch('/api/admin/rooms', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        const msg = document.getElementById('roomMessage');
        msg.className = 'message success';
        msg.textContent = result.message;
        
        document.getElementById('roomNumber').value = '';
        document.getElementById('roomCapacity').value = '';
        
        form.removeAttribute('data-edit-id');
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Add Room';
        submitBtn.className = 'btn btn-primary';
        
        loadRooms();
    } catch (error) {
        document.getElementById('roomMessage').className = 'message error';
        document.getElementById('roomMessage').textContent = 'Error saving room';
    }
});

async function loadFaculty() {
    try {
        const response = await fetch('/api/admin/faculty', {
            headers: getAuthHeaders()
        });
        const faculty = await response.json();
        
        const facultySelect = document.getElementById('courseFaculty');
        const labFacultySelect = document.getElementById('labFaculty');
        facultySelect.innerHTML = '<option value="">Select Faculty</option>';
        labFacultySelect.innerHTML = '<option value="">Select Faculty</option>';
        
        faculty.forEach(f => {
            facultySelect.innerHTML += `<option value="${f._id}">${f.fullName}</option>`;
            labFacultySelect.innerHTML += `<option value="${f._id}">${f.fullName}</option>`;
        });
        
        const list = document.getElementById('facultyList');
        list.innerHTML = '<h3>Registered Faculty</h3>';
        faculty.forEach(f => {
            list.innerHTML += `
                <div class="list-item">
                    <div>
                        <strong>${f.fullName}</strong><br>
                        <small>${f.email} | ${f.department || 'N/A'}</small><br>
                        <small>Courses: ${f.assignedCourses?.length || 0} | Labs: ${f.assignedLabs?.length || 0}</small>
                    </div>
                    <button onclick="deleteFaculty('${f._id}')" class="btn btn-danger">Delete</button>
                </div>
            `;
        });
    } catch (error) {
        console.error('Error loading faculty:', error);
    }
}

async function loadCourses() {
    const semester = document.getElementById('courseSemester').value;
    if (!semester) return;
    
    try {
        const response = await fetch(`/api/admin/courses/${semester}`, {
            headers: getAuthHeaders()
        });
        const courses = await response.json();
        
        const list = document.getElementById('coursesList');
        if (courses.length === 0) {
            list.innerHTML = '<h3>Added Courses</h3><p style="color: #666;">No courses added yet for this semester.</p>';
        } else {
            list.innerHTML = '<h3>Added Courses (' + courses.length + ')</h3>';
            courses.forEach(c => {
                list.innerHTML += `
                    <div class="list-item">
                        <div>
                            <strong>${c.courseName}</strong> (${c.courseCode})<br>
                            <small>Hours/Week: ${c.hoursPerWeek} | Faculty: ${c.faculty?.fullName || 'Not Assigned'}</small>
                        </div>
                        <div>
                            <button onclick="editCourse('${c._id}', '${c.courseCode}', '${c.courseName}', ${c.hoursPerWeek}, '${c.faculty?._id || ''}')" class="btn btn-primary" style="margin-right: 10px;">Edit</button>
                            <button onclick="deleteCourse('${c._id}')" class="btn btn-danger">Delete</button>
                        </div>
                    </div>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

function editCourse(id, code, name, hours, facultyId) {
    document.getElementById('courseCode').value = code;
    document.getElementById('courseName').value = name;
    document.getElementById('hoursPerWeek').value = hours;
    document.getElementById('courseFaculty').value = facultyId;
    
    const form = document.getElementById('courseForm');
    form.setAttribute('data-edit-id', id);
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Course';
    submitBtn.className = 'btn btn-success';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadLabs() {
    const semester = document.getElementById('labSemester').value;
    if (!semester) return;
    
    try {
        const response = await fetch(`/api/admin/lab-courses/${semester}`, {
            headers: getAuthHeaders()
        });
        const labs = await response.json();
        
        const list = document.getElementById('labsList');
        if (labs.length === 0) {
            list.innerHTML = '<h3>Added Labs</h3><p style="color: #666;">No labs added yet for this semester.</p>';
        } else {
            list.innerHTML = '<h3>Added Labs (' + labs.length + ')</h3>';
            labs.forEach(l => {
                list.innerHTML += `
                    <div class="list-item">
                        <div>
                            <strong>${l.labName}</strong> (${l.labCode})<br>
                            <small>Hours/Session: ${l.hoursPerSession} | Hours/Week: ${l.hoursPerWeek} | Faculty: ${l.faculty?.fullName || 'Not Assigned'}</small>
                        </div>
                        <div>
                            <button onclick="editLab('${l._id}', '${l.labCode}', '${l.labName}', ${l.hoursPerSession}, ${l.hoursPerWeek}, '${l.faculty?._id || ''}')" class="btn btn-primary" style="margin-right: 10px;">Edit</button>
                            <button onclick="deleteLab('${l._id}')" class="btn btn-danger">Delete</button>
                        </div>
                    </div>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading labs:', error);
    }
}

function editLab(id, code, name, hoursPerSession, hoursPerWeek, facultyId) {
    document.getElementById('labCode').value = code;
    document.getElementById('labName').value = name;
    document.getElementById('hoursPerSession').value = hoursPerSession;
    document.getElementById('labHoursPerWeek').value = hoursPerWeek;
    document.getElementById('labFaculty').value = facultyId;
    
    const form = document.getElementById('labForm');
    form.setAttribute('data-edit-id', id);
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Lab';
    submitBtn.className = 'btn btn-success';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadRooms() {
    const semester = document.getElementById('roomSemester').value;
    if (!semester) return;
    
    try {
        const response = await fetch(`/api/admin/rooms/${semester}`, {
            headers: getAuthHeaders()
        });
        const rooms = await response.json();
        
        const list = document.getElementById('roomsList');
        if (rooms.length === 0) {
            list.innerHTML = '<h3>Added Rooms</h3><p style="color: #666;">No rooms added yet for this semester.</p>';
        } else {
            list.innerHTML = '<h3>Added Rooms (' + rooms.length + ')</h3>';
            rooms.forEach(r => {
                list.innerHTML += `
                    <div class="list-item">
                        <div>
                            <strong>${r.roomNumber}</strong><br>
                            <small>Type: ${r.roomType} | Capacity: ${r.capacity}</small>
                        </div>
                        <div>
                            <button onclick="editRoom('${r._id}', '${r.roomNumber}', '${r.roomType}', ${r.capacity})" class="btn btn-primary" style="margin-right: 10px;">Edit</button>
                            <button onclick="deleteRoom('${r._id}')" class="btn btn-danger">Delete</button>
                        </div>
                    </div>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading rooms:', error);
    }
}

function editRoom(id, roomNumber, roomType, capacity) {
    document.getElementById('roomNumber').value = roomNumber;
    document.getElementById('roomType').value = roomType;
    document.getElementById('roomCapacity').value = capacity;
    
    const form = document.getElementById('roomForm');
    form.setAttribute('data-edit-id', id);
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Room';
    submitBtn.className = 'btn btn-success';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadLeaveRequests() {
    try {
        const response = await fetch('/api/admin/leave-requests', {
            headers: getAuthHeaders()
        });
        const requests = await response.json();
        
        const list = document.getElementById('leavesList');
        list.innerHTML = '<h3>Leave Requests</h3>';
        requests.forEach(r => {
            list.innerHTML += `
                <div class="list-item">
                    <div>
                        <strong>${r.faculty?.fullName}</strong><br>
                        <small>Date: ${new Date(r.date).toLocaleDateString()} | Reason: ${r.reason}</small><br>
                        <small>Status: ${r.status}</small>
                    </div>
                    <div>
                        <button onclick="updateLeaveStatus('${r._id}', 'approved')" class="btn btn-success">Approve</button>
                        <button onclick="updateLeaveStatus('${r._id}', 'rejected')" class="btn btn-danger">Reject</button>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error('Error loading leave requests:', error);
    }
}

window.generateTimetable = async function() {
    const semester = document.getElementById('generateSemester').value;
    if (!semester) {
        const msg = document.getElementById('generateMessage');
        msg.className = 'message error';
        msg.textContent = 'Please enter semester name';
        return;
    }
    
    const msg = document.getElementById('generateMessage');
    msg.className = 'message';
    msg.textContent = 'Generating timetable...';
    
    try {
        const response = await fetch('/api/timetable/generate', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ semester })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            msg.className = 'message success';
            msg.textContent = result.message;
            displayTimetablePreview(result.timetable);
        } else {
            msg.className = 'message error';
            msg.textContent = result.message || 'Error generating timetable';
        }
    } catch (error) {
        msg.className = 'message error';
        msg.textContent = 'Connection error: ' + error.message;
        console.error('Timetable generation error:', error);
    }
}

function displayTimetablePreview(timetable) {
    const preview = document.getElementById('timetablePreview');
    if (!timetable) return;
    
    let html = '<div class="timetable-preview">';
    html += '<div class="timetable-actions">';
    html += `<button onclick="publishTimetable('${timetable._id}')" class="btn btn-success">Publish Timetable</button>`;
    html += `<button onclick="generateTimetable()" class="btn btn-primary">Regenerate</button>`;
    html += '</div>';
    
    html += '<h3 style="text-align: center; margin: 20px 0;">Class Timetable - Section A</h3>';
    html += '<p style="text-align: center; color: #666; margin-bottom: 10px;">Semester: ' + timetable.semester + '</p>';
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const schedule = timetable.schedule;
    
    // Helper to get hour from time slot
    const getHour = (slot) => {
        const match = slot.match(/(\d+):00 (AM|PM)/);
        if (!match) return 0;
        let hour = parseInt(match[1]);
        const period = match[2];
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        return hour;
    };
    
    // Helper to add minutes to time
    const addMinutes = (timeStr, minutes) => {
        const match = timeStr.match(/(\d+):00 (AM|PM)/);
        if (!match) return timeStr;
        let hour = parseInt(match[1]);
        const period = match[2];
        
        // Convert to 24-hour
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        
        // Add minutes
        let totalMinutes = hour * 60 + minutes;
        let newHour = Math.floor(totalMinutes / 60);
        let newMinutes = totalMinutes % 60;
        
        // Convert back to 12-hour
        const newPeriod = newHour >= 12 ? 'PM' : 'AM';
        if (newHour > 12) newHour -= 12;
        if (newHour === 0) newHour = 12;
        
        return `${newHour}:${newMinutes.toString().padStart(2, '0')} ${newPeriod}`;
    };
    
    // Get all time slots and sort them
    const timeSlots = Object.keys(schedule[days[0]] || {}).sort((a, b) => {
        return getHour(a) - getHour(b);
    });
    
    // Track which slots are part of 2-hour labs (to skip second hour)
    const processedSlots = new Set();
    
    // Create main timetable
    html += '<table class="timetable-table" style="width: 100%; border-collapse: collapse; margin: 20px 0;">';
    
    // Header row
    html += '<thead><tr style="background: #667eea; color: white;">';
    html += '<th style="padding: 12px; border: 1px solid #ddd;">Time</th>';
    days.forEach(day => {
        html += `<th style="padding: 12px; border: 1px solid #ddd;">${day}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    let periodCount = 0;
    
    // Time slot rows
    for (let idx = 0; idx < timeSlots.length; idx++) {
        const timeSlot = timeSlots[idx];
        
        if (processedSlots.has(timeSlot)) continue;
        
        const firstSlot = schedule[days[0]][timeSlot];
        
        // Check if this is a lunch slot
        if (firstSlot && firstSlot.type === 'lunch') {
            const startTime = timeSlot.split(' - ')[0];
            const endTime = addMinutes(startTime, 45);
            html += '<tr>';
            html += `<td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background: #f8f9fa;">${startTime} - ${endTime}</td>`;
            days.forEach(day => {
                html += '<td style="padding: 10px; border: 1px solid #ddd; background: #d4edda; text-align: center; font-weight: bold;">LUNCH</td>';
            });
            html += '</tr>';
            periodCount = 0;
            continue;
        }
        
        // Add break row after every 2 periods
        if (periodCount > 0 && periodCount % 2 === 0) {
            const breakStart = timeSlot.split(' - ')[0];
            const breakEnd = addMinutes(breakStart, 15);
            html += '<tr style="background: #fff3cd;">';
            html += `<td style="padding: 5px; border: 1px solid #ddd; text-align: center; font-size: 0.9em;">${breakStart} - ${breakEnd}</td>`;
            html += '<td colspan="5" style="padding: 5px; text-align: center; font-size: 0.9em; font-style: italic;">BREAK</td>';
            html += '</tr>';
        }
        
        // Check if this is a 2-hour lab slot (ONLY merge labs, not theory)
        const nextTimeSlot = timeSlots[idx + 1];
        let isLabSlot = false;
        let displayTime = timeSlot;
        
        // Check if current slot has lab data (batches)
        if (firstSlot && typeof firstSlot === 'object' && !firstSlot.type) {
            // This is a lab slot (has batches like A, B, C)
            isLabSlot = true;
            
            if (nextTimeSlot) {
                const nextSlot = schedule[days[0]][nextTimeSlot];
                
                // Check if next slot is ALSO a lab slot with SAME labs
                if (nextSlot && typeof nextSlot === 'object' && !nextSlot.type) {
                    // Verify it's the same lab by checking first batch
                    const firstBatch = Object.keys(firstSlot)[0];
                    const nextFirstBatch = Object.keys(nextSlot)[0];
                    
                    if (firstBatch && nextFirstBatch && 
                        firstSlot[firstBatch].code === nextSlot[nextFirstBatch].code) {
                        // Same lab continues, merge the time
                        const startTime = timeSlot.split(' - ')[0];
                        const endTime = nextTimeSlot.split(' - ')[1];
                        displayTime = `${startTime} - ${endTime}`;
                        processedSlots.add(nextTimeSlot);
                    }
                }
            }
        }
        
        html += '<tr>';
        html += `<td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background: #f8f9fa;">${displayTime}</td>`;
        
        days.forEach(day => {
            const slot = schedule[day][timeSlot];
            
            if (!slot) {
                html += '<td style="padding: 10px; border: 1px solid #ddd;">-</td>';
            } else if (slot.type === 'lecture') {
                html += `<td style="padding: 10px; border: 1px solid #ddd;">
                    <div style="font-weight: bold;">${slot.name}</div>
                    <div style="font-size: 0.85em; color: #666;">Room: ${slot.room}</div>
                </td>`;
            } else {
                // Lab slots with batches
                html += '<td style="padding: 10px; border: 1px solid #ddd;">';
                for (let batch in slot) {
                    if (slot[batch].type === 'lab') {
                        html += `<div style="margin-bottom: 5px; padding: 6px; background: #e7f3ff; border-left: 3px solid #667eea; border-radius: 4px;">
                            <div style="font-weight: bold;">${slot[batch].name} (Batch ${slot[batch].batch})</div>
                            <div style="font-size: 0.85em; color: #666;">Room: ${slot[batch].room}</div>
                        </div>`;
                    }
                }
                html += '</td>';
            }
        });
        
        html += '</tr>';
        periodCount++;
    }
    
    html += '</tbody></table>';
    
    // Course details section
    html += '<div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px;">';
    html += '<h4>Course Details</h4>';
    html += '<table style="width: 100%; border-collapse: collapse;">';
    html += '<tr style="background: #667eea; color: white;"><th style="padding: 8px; border: 1px solid #ddd;">Course Code</th><th style="padding: 8px; border: 1px solid #ddd;">Course Name</th><th style="padding: 8px; border: 1px solid #ddd;">Faculty Name</th></tr>';
    
    // Collect unique courses
    const coursesMap = {};
    days.forEach(day => {
        timeSlots.forEach(timeSlot => {
            const slot = schedule[day][timeSlot];
            if (slot && slot.code) {
                if (slot.type === 'lecture') {
                    coursesMap[slot.code] = { name: slot.name, faculty: slot.faculty };
                } else {
                    for (let batch in slot) {
                        if (slot[batch].code) {
                            coursesMap[slot[batch].code] = { name: slot[batch].name, faculty: slot[batch].faculty };
                        }
                    }
                }
            }
        });
    });
    
    for (let code in coursesMap) {
        html += `<tr><td style="padding: 8px; border: 1px solid #ddd;">${code}</td><td style="padding: 8px; border: 1px solid #ddd;">${coursesMap[code].name}</td><td style="padding: 8px; border: 1px solid #ddd;">${coursesMap[code].faculty}</td></tr>`;
    }
    
    html += '</table></div>';
    html += '</div>';
    
    preview.innerHTML = html;
}

window.publishTimetable = async function(id) {
    try {
        const response = await fetch(`/api/timetable/publish/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders()
        });
        
        const result = await response.json();
        alert(result.message);
    } catch (error) {
        alert('Error publishing timetable');
    }
}

async function deleteCourse(id) {
    if (!confirm('Delete this course?')) return;
    try {
        await fetch(`/api/admin/courses/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        loadCourses();
    } catch (error) {
        alert('Error deleting course');
    }
}

async function deleteLab(id) {
    if (!confirm('Delete this lab?')) return;
    try {
        await fetch(`/api/admin/lab-courses/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        loadLabs();
    } catch (error) {
        alert('Error deleting lab');
    }
}

async function deleteFaculty(id) {
    if (!confirm('Delete this faculty?')) return;
    try {
        await fetch(`/api/admin/faculty/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        loadFaculty();
    } catch (error) {
        alert('Error deleting faculty');
    }
}

async function deleteRoom(id) {
    if (!confirm('Delete this room?')) return;
    try {
        await fetch(`/api/admin/rooms/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        loadRooms();
    } catch (error) {
        alert('Error deleting room');
    }
}

async function updateLeaveStatus(id, status) {
    try {
        await fetch(`/api/admin/leave-requests/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ status })
        });
        loadLeaveRequests();
    } catch (error) {
        alert('Error updating leave request');
    }
}

// Auto-load data on dashboard load
setTimeout(async function() {
    console.log('Initializing dashboard...');
    
    // Load faculty first
    await loadFaculty();
    console.log('Faculty loaded');
    
    // Load all semesters for dropdowns
    await loadAllSemesters();
    console.log('Semesters loaded');
    
    await loadExistingSemesters();
    console.log('Existing semesters displayed');
    
    // Auto-load last used semester data if available
    const lastSemester = localStorage.getItem('lastSemester');
    if (lastSemester) {
        console.log('Found last semester:', lastSemester);
        document.getElementById('courseSemester').value = lastSemester;
        document.getElementById('labSemester').value = lastSemester;
        document.getElementById('roomSemester').value = lastSemester;
        
        // Load data for last semester
        await loadCourses();
        await loadLabs();
        await loadRooms();
        
        console.log('Auto-loaded data for semester:', lastSemester);
    } else {
        console.log('No last semester found in localStorage');
    }
}, 1000);
