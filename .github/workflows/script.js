const button = document.getElementById("menu-btn");
const menu = document.getElementById("side-menu");

button.addEventListener("click", function () {
    menu.classList.toggle("open");
});

// ===== DATA: the filing cabinet =====
const courses = {
    "Computer Engineering": {
                "1st year": {
            "fall": [
                {
                    code: "CH101",
                    name: "General Chemistry",
                    group: "G1",
                    sessions: [
                        { day: "Tuesday", start: "14:00", hours: 3 }
                    ]
                },
                {
                    code: "MT111",
                    name: "Calculus I",
                    group: "G1",
                    sessions: [
                        { day: "Monday", start: "12:00", hours: 2 },
                        { day: "Tuesday", start: "09:00", hours: 2 }
                    ]
                },
                {
                    code: "PS111",
                    name: "General Physics",
                    group: "G1",
                    sessions: [
                        { day: "Wednesday", start: "09:00", hours: 3 }
                    ]
                },
                {
                    code: "ENG101",
                    name: "Introduction to Computer",
                    group: "G1",
                    sessions: [
                        { day: "Monday", start: "09:00", hours: 3 }
                    ]
                },
                {
                    code: "ENG103",
                    name: "Computer Aided Design",
                    group: "G1",
                    sessions: [
                        { day: "Monday", start: "14:00", hours: 3 }
                    ]
                }
            ],
            "spring": []
        },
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

// The names in the Department menu
const departments = [
    "Artificial Intelligence Engineering",
    "Automotive Engineering",
    "Civil Engineering",
    "Computer Engineering",
    "Electrical & Electronics Engineering",
    "Energy Systems Engineering",
    "Industrial Engineering",
    "Mechanical Engineering",
    "Quantity Surveying",
    "Software Engineering"
];

let selectedDepartment = null;   // nothing picked yet

const yearNames = ["1st year", "2nd year", "3rd year", "4th year"];
const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const tableRows = document.querySelectorAll('.table tbody tr');
const departmentBtn = document.querySelector('.main');
const semesterBtn = document.querySelector('.main2');   // the "Filter" button
const defaultFilterText = semesterBtn ? semesterBtn.textContent : '';

// ===== TABLE =====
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
                if (row.cells[0].textContent.trim().startsWith(label)) {
                    row.cells[column].textContent = course.code;
                }
            });
        }
    });
}

// ===== PICK MENUS (built by JavaScript) =====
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
            gap: 10px;
            width: max-content;
            min-width: 190px;
            max-width: 300px;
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
        .pick-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-height: 320px;
            overflow-y: auto;
            padding: 2px 4px 2px 2px;
        }
        .pick-option {
            border: none;
            border-radius: 999px;
            padding: 12px 16px;
            font-size: 16px;
            cursor: pointer;
            background: #f1f3f5;
            transition: background-color 0.2s, transform 0.15s, color 0.2s;
        }
        .pick-option:hover {
            background: #0dd6e4;
            color: white;
            transform: scale(1.03);
        }
        @keyframes pickIn {
            from { opacity: 0; transform: translateY(-8px); }
            to   { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
}

function showPickMenu(titleText, options, onPick, anchor) {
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

    const list = document.createElement('div');
    list.className = 'pick-list';
    options.forEach(option => {
        const b = document.createElement('button');
        b.className = 'pick-option';
        b.textContent = option;
        b.addEventListener('click', () => onPick(option));
        list.appendChild(b);
    });
    box.appendChild(list);

    // float right under the button we were given
    const r = anchor.getBoundingClientRect();
    box.style.top = (window.scrollY + r.bottom + 8) + 'px';
    box.style.left = (window.scrollX + r.left) + 'px';
    document.body.appendChild(box);
}

// ===== FILTER BUTTON: locked until a department is picked =====
function lockFilter() {
    semesterBtn.disabled = true;
    semesterBtn.style.opacity = '0.4';
    semesterBtn.style.cursor = 'not-allowed';
}

function unlockFilter() {
    semesterBtn.disabled = false;
    semesterBtn.style.opacity = '1';
    semesterBtn.style.cursor = 'pointer';
}

// ===== THE FLOW: Department, then Year, then Semester, then the table =====
function askDepartment() {
    showPickMenu("Department", departments, name => {
        closePickMenu();
        selectedDepartment = name;
        departmentBtn.textContent = name;

        // a new department means starting over
        clearTable();
        semesterBtn.textContent = defaultFilterText;
        unlockFilter();
    }, departmentBtn);
}

function askYear() {
    showPickMenu("Year", ["1", "2", "3", "4"], year => askSemester(year), semesterBtn);
}

function askSemester(year) {
    showPickMenu("Semester", ["Fall", "Spring"], semester => {
        closePickMenu();
        showTimetable(year, semester);
    }, semesterBtn);
}

function showTimetable(year, semester) {
    const yearKey = yearNames[Number(year) - 1];
    const list = courses[selectedDepartment]?.[yearKey]?.[semester.toLowerCase()] || [];

    clearTable();
    list.forEach(course => addCourseToTable(course));
    semesterBtn.textContent = "Year " + year + " - " + semester;
}

// ===== START (only on the page that has these buttons) =====
if (departmentBtn && semesterBtn) {
    prepareTable();

    semesterBtn.style.transition = 'opacity 0.3s';   // smooth fade
    lockFilter();                                    // locked at the start

    departmentBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        askDepartment();
    });

    semesterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        askYear();
    });

    document.addEventListener('click', closePickMenu);   // click outside = close
}
