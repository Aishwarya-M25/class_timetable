checkAuth();

function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    
    document.getElementById(section + 'Section').classList.add('active');
    event.target.classList.add('active');
    
    if (section === 'profile') loadProfile();
    if (section === 'leave') loadMyLeaveRequests();
}

async function loadProfile() {
    try {
        const response = await fetch('/api/faculty/profile', {
            headers: getAuthHeaders()
        });
        const profile = await response.json();
        
        const info = document.getElementById('profileInfo');
        info.innerHTML = `
            <h3>${profile.fullName}</h3>
            <p><strong>Email:</strong> ${profile.email}</p>
            <p><strong>Department:</strong> ${profile.department || 'N/A'}</p>
            <p><strong>Phone:</strong> ${profile.phone || 'N/A'}</p>
            <p><strong>Assigned Courses:</strong> ${profile.assignedCourses?.length || 0}</p>
            <p><strong>Assigned Labs:</strong> ${profile.assignedLabs?.length || 0}</p>
        `;
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

async function loadTimetable() {
    const semester = document.getElementById('timetableSemester').value;
    if (!semester) {
        alert('Please enter semester');
        return;
    }
    
    try {
        const response = await fetch(`/api/timetable/${semester}`, {
            headers: getAuthHeaders()
        });
        const timetable = await response.json();
        
        if (!timetable) {
            document.getElementById('timetableDisplay').innerHTML = '<p>No timetable published yet.</p>';
            return;
        }
        
        displayTimetable(timetable);
    } catch (error) {
        console.error('Error loading timetable:', error);
    }
}

function displayTimetable(timetable) {
    const display = document.getElementById('timetableDisplay');
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const schedule = timetable.schedule;
    
    // Get all time slots and sort them
    const timeSlots = Object.keys(schedule[days[0]] || {}).sort((a, b) => {
        const getHour = (slot) => {
            const match = slot.match(/(\d+):00 (AM|PM)/);
            if (!match) return 0;
            let hour = parseInt(match[1]);
            const period = match[2];
            if (period === 'PM' && hour !== 12) hour += 12;
            if (period === 'AM' && hour === 12) hour = 0;
            return hour;
        };
        return getHour(a) - getHour(b);
    });
    
    let html = '<div class="timetable-view">';
    html += '<h3 style="text-align: center; margin: 20px 0;">My Timetable</h3>';
    
    // Create main timetable
    html += '<table class="timetable-table" style="width: 100%; border-collapse: collapse; margin: 20px 0;">';
    
    // Header row
    html += '<thead><tr style="background: #667eea; color: white;">';
    html += '<th style="padding: 12px; border: 1px solid #ddd;">Time</th>';
    days.forEach(day => {
        html += `<th style="padding: 12px; border: 1px solid #ddd;">${day}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    // Track processed slots for 2-hour labs
    const processedSlots = new Set();
    
    // Time slot rows
    timeSlots.forEach((timeSlot, idx) => {
        if (processedSlots.has(timeSlot)) return;
        
        const firstSlot = schedule[days[0]][timeSlot];
        
        // Check if lunch
        if (firstSlot && firstSlot.type === 'lunch') {
            html += '<tr>';
            html += `<td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background: #f8f9fa;">${timeSlot}</td>`;
            days.forEach(day => {
                html += '<td style="padding: 10px; border: 1px solid #ddd; background: #d4edda; text-align: center; font-weight: bold;">LUNCH</td>';
            });
            html += '</tr>';
            return;
        }
        
        // Check if this is a 2-hour lab slot
        const nextTimeSlot = timeSlots[idx + 1];
        let displayTime = timeSlot;
        
        if (firstSlot && typeof firstSlot === 'object' && !firstSlot.type) {
            // Lab slot - check if 2 hours
            if (nextTimeSlot) {
                const nextSlot = schedule[days[0]][nextTimeSlot];
                if (nextSlot && typeof nextSlot === 'object' && !nextSlot.type) {
                    const firstBatch = Object.keys(firstSlot)[0];
                    const nextFirstBatch = Object.keys(nextSlot)[0];
                    if (firstBatch && nextFirstBatch && firstSlot[firstBatch].code === nextSlot[nextFirstBatch].code) {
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
            
            if (!slot || slot.type === 'reserved') {
                html += '<td style="padding: 10px; border: 1px solid #ddd;">-</td>';
            } else if (slot.type === 'free') {
                html += '<td style="padding: 10px; border: 1px solid #ddd; background: #e2e3e5; text-align: center;">-</td>';
            } else if (slot.type === 'lecture') {
                html += `<td style="padding: 10px; border: 1px solid #ddd;">
                    <div style="font-weight: bold;">${slot.name}</div>
                    <div style="font-size: 0.85em; color: #666;">Room: ${slot.room}</div>
                </td>`;
            } else {
                // Lab slots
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
    });
    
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
    
    display.innerHTML = html;
}

document.getElementById('leaveForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        date: document.getElementById('leaveDate').value,
        reason: document.getElementById('leaveReason').value
    };
    
    try {
        const response = await fetch('/api/faculty/leave-request', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        const msg = document.getElementById('leaveMessage');
        msg.className = 'message success';
        msg.textContent = result.message;
        e.target.reset();
        loadMyLeaveRequests();
    } catch (error) {
        document.getElementById('leaveMessage').className = 'message error';
        document.getElementById('leaveMessage').textContent = 'Error submitting request';
    }
});

async function loadMyLeaveRequests() {
    try {
        const response = await fetch('/api/faculty/leave-requests', {
            headers: getAuthHeaders()
        });
        const requests = await response.json();
        
        const list = document.getElementById('myLeaveRequests');
        list.innerHTML = '<h3>My Leave Requests</h3>';
        requests.forEach(r => {
            list.innerHTML += `
                <div class="list-item">
                    <div>
                        <strong>Date:</strong> ${new Date(r.date).toLocaleDateString()}<br>
                        <strong>Reason:</strong> ${r.reason}<br>
                        <strong>Status:</strong> <span class="status-${r.status}">${r.status}</span>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error('Error loading leave requests:', error);
    }
}

loadProfile();
