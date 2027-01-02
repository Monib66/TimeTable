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

// ===== TABLE: draws curvy course blocks =====
const blockColors = ["#ffd6e0", "#d6f5e3", "#d9e4ff", "#fff1c1", "#e7d9ff", "#ffe0c7"];

function injectBlockStyle() {
    if (document.getElementById('block-style')) return;
    const style = document.createElement('style');
    style.id = 'block-style';
    style.textContent = `
        .table td.course-cell {
            position: relative;
            padding: 0;
        }
        .course-block {
            position: absolute;
            inset: 4px;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            padding: 4px;
            border-radius: 16px;
            color: #222;
            text-align: center;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
            animation: blockIn 0.25s ease;
            transition: transform 0.15s, box-shadow 0.15s;
        }
        .course-block:hover {
            transform: scale(1.04);
            box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
        }
        .course-code {
            font-weight: bold;
            font-size: 16px;
        }
        .course-name {
            font-size: 12px;
            line-height: 1.2;
        }
        @keyframes blockIn {
            from { opacity: 0; transform: scale(0.9); }
            to   { opacity: 1; transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
}

function makeBlock(course, colorIndex, span) {
    const block = document.createElement('div');
    block.className = 'course-block';
    block.style.background = blockColors[colorIndex % blockColors.length];

    const code = document.createElement('div');
    code.className = 'course-code';
    code.textContent = course.code;
    block.appendChild(code);

    // the name only fits in blocks that are 2 hours or longer
    if (course.name && span >= 2) {
        const name = document.createElement('div');
        name.className = 'course-name';
        name.textContent = course.name;
        block.appendChild(name);
    }
    return block;
}

function drawTable(list) {
    injectBlockStyle();
    const rows = Array.from(tableRows);
    const firstHour = parseInt(rows[0].cells[0].textContent);   // 9 from "09:00-10:00"

    // 1. an empty grid: one spot for every hour and every day
    const grid = rows.map(() => weekDays.map(() => null));

    // 2. put every session on the grid
    list.forEach((course, courseIndex) => {
        course.sessions.forEach(session => {
            const col = weekDays.indexOf(session.day);
            const startRow = parseInt(session.start) - firstHour;
            if (col < 0 || startRow < 0 || startRow >= rows.length) return;

            const span = Math.min(session.hours, rows.length - startRow);
            for (let h = 0; h < span; h++) {
                grid[startRow + h][col] = { course, color: courseIndex, first: h === 0, span };
            }
        });
    });

    // 3. rebuild every row from the grid
    rows.forEach((row, r) => {
        while (row.cells.length > 1) row.deleteCell(1);   // keep only the time cell

        weekDays.forEach((day, c) => {
            const spot = grid[r][c];
            if (spot && !spot.first) return;   // already covered by the block above

            const td = row.insertCell();
            if (spot) {
                td.rowSpan = spot.span;
                td.className = 'course-cell';
                td.appendChild(makeBlock(spot.course, spot.color, spot.span));
            }
        });
    });
}

function clearTable() {
    drawTable([]);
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
function showTimetable(year, semester) {
    const yearKey = yearNames[Number(year) - 1];
    const list = courses[selectedDepartment]?.[yearKey]?.[semester.toLowerCase()] || [];

    drawTable(list);
    semesterBtn.textContent = "Year " + year + " - " + semester;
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


// ===== START (only on the page that has these buttons) =====
if (departmentBtn && semesterBtn) {
        drawTable([]);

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
