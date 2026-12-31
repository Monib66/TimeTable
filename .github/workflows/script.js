const button = document.getElementById("menu-btn");
const menu = document.getElementById("side-menu");

button.addEventListener("click", function () {
    menu.classList.toggle("open");
});

// the filing cabinet 
const courses = {
    "Computer Engineering": {
        "3rd year": {
            "fall": [
                {
                    code: "CEN 307",
                    sessions: [
                        { day: "Wednesday", start: "09:00", hours: 3 },
                        { day: "Friday", start: "14:00", hours: 2 }
                    ]
                }
            ],
            "spring": []
        },
        "4th year": {
            "fall": [
                {
                    code: "CEN 403",
                    sessions: [
                        { day: "Monday", start: "12:00", hours: 2 },
                        { day: "Tuesday", start: "12:00", hours: 2 }
                    ]
                }
            ],
            "spring": []
        }
    }
};

// Temporary, until the department button exists
let selectedDepartment = "Computer Engineering";

const yearNames = ["1st year", "2nd year", "3rd year", "4th year"];
const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const tableRows = document.querySelectorAll('.table tbody tr');
const semesterBtn = document.querySelector('.main2');

//  TABLE 
function prepareTable() {
    tableRows.forEach(row => {
        while (row.cells.length < weekDays.length + 1) {
            row.insertCell();
        }
    });
}

function clearTable() {
    tableRows.forEach(row => {
        for (let i = 1; i < row.cells.length; i++) {
            row.cells[i].textContent = '';
        }
    });
}

function addCourseToTable(course) {
    course.sessions.forEach(session => {
        const column = weekDays.indexOf(session.day) + 1;
        const startHour = parseInt(session.start);
        for (let h = 0; h < session.hours; h++) {
            const label = String(startHour + h).padStart(2, '0') + ':00';
            tableRows.forEach(row => {
                if (row.cells[0].textContent.trim() === label) {
                    row.cells[column].textContent = course.code;
                }
            });
        }
    });
}

function closePickMenu() {
    const old = document.getElementById('pick-menu');
    if (old) old.remove();
}

function injectPickStyle() {
    if (document.getElementById('pick-style')) return;
    const style = document.createElement('style');
    style.id = 'pick-style';
    style.textContent = `
        .pick-menu {
            position: absolute;
            z-index: 20;
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: 190px;
            padding: 14px;
            background: white;
            border-radius: 22px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
            animation: pickIn 0.2s ease;
        }
        .pick-title {
            text-align: center;
            font-weight: bold;
            font-size: 18px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e3e3e3;
        }
        .pick-option {
            border: none;
            border-radius: 999px;
            padding: 12px;
            font-size: 16px;
            cursor: pointer;
            background: #f1f3f5;
            transition: background-color 0.2s, transform 0.15s, color 0.2s;
        }
        .pick-option:hover {
            background: #0dd6e4;
            color: white;
            transform: scale(1.04);
        }
        @keyframes pickIn {
            from { opacity: 0; transform: translateY(-8px); }
            to   { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
}

function showPickMenu(titleText, options, onPick) {
    closePickMenu();
    injectPickStyle();

    const box = document.createElement('div');
    box.id = 'pick-menu';
    box.className = 'pick-menu';
    box.addEventListener('click', e => e.stopPropagation());

    const title = document.createElement('div');
    title.className = 'pick-title';
    title.textContent = titleText;
    box.appendChild(title);

    options.forEach(option => {
        const b = document.createElement('button');
        b.className = 'pick-option';
        b.textContent = option;
        b.addEventListener('click', () => onPick(option));
        box.appendChild(b);
    });

    // float right under the semester button
    const r = semesterBtn.getBoundingClientRect();
    box.style.top = (window.scrollY + r.bottom + 8) + 'px';
    box.style.left = (window.scrollX + r.left) + 'px';
    document.body.appendChild(box);
}


// ===== THE FLOW: Year, then Semester, then the table =====
function askYear() {
    showPickMenu("Year", ["1", "2", "3", "4"], year => askSemester(year));
}

function askSemester(year) {
    showPickMenu("Semester", ["Fall", "Spring"], semester => {
        closePickMenu();
        showTimetable(year, semester);
    });
}

function showTimetable(year, semester) {
    const yearKey = yearNames[Number(year) - 1];
    const list = courses[selectedDepartment]?.[yearKey]?.[semester.toLowerCase()] || [];

    clearTable();
    list.forEach(course => addCourseToTable(course));
    semesterBtn.textContent = "Year " + year + " - " + semester;
}

// ===== START (only on the page that has the semester button) =====
if (semesterBtn) {
    prepareTable();
    semesterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        askYear();
    });
    document.addEventListener('click', closePickMenu);   // click outside = close
}
