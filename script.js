/* =========================================================
   STUDENT PERFORMANCE MANAGEMENT SYSTEM
   Step 15 - Final Version
   ========================================================= */


/* ================= DOM ELEMENTS ================= */

const studentForm =
    document.getElementById("studentForm");

const studentNameInput =
    document.getElementById("studentName");

const rollNumberInput =
    document.getElementById("rollNumber");

const subjectsInput =
    document.getElementById("subjects");

const submitButton =
    document.getElementById("submitButton");

const cancelEditButton =
    document.getElementById("cancelEditButton");

const formTitle =
    document.getElementById("formTitle");

const resultSection =
    document.getElementById("resultSection");

const resultContent =
    document.getElementById("resultContent");

const closeResultButton =
    document.getElementById("closeResultButton");

const printResultButton =
    document.getElementById("printResultButton");

const downloadReportButton =
    document.getElementById("downloadReportButton");

const studentRecordsBody =
    document.getElementById("studentRecordsBody");

const noRecordsMessage =
    document.getElementById("noRecordsMessage");

const searchInput =
    document.getElementById("searchInput");

const resultFilter =
    document.getElementById("resultFilter");

const gradeFilter =
    document.getElementById("gradeFilter");

const sortSelect =
    document.getElementById("sortSelect");

const exportCsvButton =
    document.getElementById("exportCsvButton");

const totalStudents =
    document.getElementById("totalStudents");

const averagePercentage =
    document.getElementById("averagePercentage");

const highestPercentage =
    document.getElementById("highestPercentage");

const lowestPercentage =
    document.getElementById("lowestPercentage");

const passedStudents =
    document.getElementById("passedStudents");

const failedStudents =
    document.getElementById("failedStudents");

const gradeAPlus =
    document.getElementById("gradeAPlus");

const gradeA =
    document.getElementById("gradeA");

const gradeB =
    document.getElementById("gradeB");

const gradeC =
    document.getElementById("gradeC");

const gradeD =
    document.getElementById("gradeD");

const gradeF =
    document.getElementById("gradeF");

const summarySubjects =
    document.getElementById("summarySubjects");

const summaryHighest =
    document.getElementById("summaryHighest");

const summaryLowest =
    document.getElementById("summaryLowest");

const summaryAverage =
    document.getElementById("summaryAverage");

const performanceChart =
    document.getElementById("performanceChart");

const topPerformersBody =
    document.getElementById("topPerformersBody");

const noTopPerformersMessage =
    document.getElementById("noTopPerformersMessage");

const subjectAnalysisBody =
    document.getElementById("subjectAnalysisBody");

const noSubjectAnalysisMessage =
    document.getElementById("noSubjectAnalysisMessage");

const classPerformanceChart =
    document.getElementById("classPerformanceChart");

const noClassPerformanceMessage =
    document.getElementById("noClassPerformanceMessage");


/* ================= DATA ================= */

let studentRecords = [];

try {
    const storedRecords =
        localStorage.getItem("studentRecords");

    if (storedRecords) {
        const parsedRecords =
            JSON.parse(storedRecords);

        studentRecords =
            Array.isArray(parsedRecords)
                ? parsedRecords
                : [];
    }
} catch (error) {
    console.error(
        "Unable to load student records:",
        error
    );

    studentRecords = [];
}

let editingStudentIndex = null;

let currentResultStudentIndex = null;


/* ================= GRADE ================= */

function getGrade(percentage) {

    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";

    return "F";
}


/* ================= PASS / FAIL ================= */

function getResult(subjects) {

    if (!subjects.length) {
        return "FAIL";
    }

    const allSubjectsPassed =
        subjects.every(
            subject =>
                Number(subject.marks) >= 40
        );

    return allSubjectsPassed
        ? "PASS"
        : "FAIL";
}


/* ================= GRADE CLASS ================= */

function getGradeClass(grade) {

    switch (grade) {

        case "A+":
            return "grade-aplus";

        case "A":
            return "grade-a";

        case "B":
            return "grade-b";

        case "C":
            return "grade-c";

        case "D":
            return "grade-d";

        case "F":
            return "grade-f";

        default:
            return "";
    }
}


/* ================= RESULT CLASS ================= */

function getResultClass(result) {

    if (result === "PASS") {
        return "result-pass";
    }

    if (result === "FAIL") {
        return "result-fail";
    }

    return "";
}


/* ================= HTML SECURITY ================= */

function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* ================= SAVE RECORDS ================= */

function saveRecords() {

    localStorage.setItem(
        "studentRecords",
        JSON.stringify(studentRecords)
    );
}


/* ================= CALCULATE STUDENT ================= */

function calculateStudentData(subjects) {

    const totalMarks =
        subjects.reduce(
            (total, subject) =>
                total + Number(subject.marks),
            0
        );

    const maximumMarks =
        subjects.length * 100;

    const percentage =
        maximumMarks
            ? (totalMarks / maximumMarks) * 100
            : 0;

    const grade =
        getGrade(percentage);

    const result =
        getResult(subjects);

    return {
        totalMarks,
        maximumMarks,
        percentage,
        grade,
        result
    };
}


/* ================= REPAIR OLD RECORDS ================= */

function repairStudentRecords() {

    studentRecords =
        studentRecords.map(student => {

            const subjects =
                Array.isArray(student.subjects)
                    ? student.subjects
                    : [];

            const calculated =
                calculateStudentData(subjects);

            return {
                ...student,
                subjects: subjects,
                totalMarks: calculated.totalMarks,
                maximumMarks: calculated.maximumMarks,
                percentage: calculated.percentage,
                grade: calculated.grade,
                result: calculated.result
            };
        });

    saveRecords();
}


/* ================= PARSE SUBJECTS ================= */

function parseSubjects(subjectText) {

    const lines =
        subjectText
            .split("\n")
            .map(line => line.trim())
            .filter(line => line !== "");

    const subjects = [];

    for (const line of lines) {

        const parts =
            line.split("-");

        if (parts.length < 2) {

            throw new Error(
                `Invalid subject format: ${line}`
            );
        }

        const subjectName =
            parts
                .slice(0, -1)
                .join("-")
                .trim();

        const marks =
            Number(
                parts[parts.length - 1].trim()
            );

        if (!subjectName) {

            throw new Error(
                "Subject name cannot be empty."
            );
        }

        if (
            Number.isNaN(marks) ||
            marks < 0 ||
            marks > 100
        ) {

            throw new Error(
                `Marks for ${subjectName} must be between 0 and 100.`
            );
        }

        subjects.push({
            name: subjectName,
            marks: marks
        });
    }

    if (!subjects.length) {

        throw new Error(
            "Please enter at least one subject."
        );
    }

    return subjects;
}


/* ================= DISPLAY RESULT ================= */

function displayResult(student, studentIndex = null) {

    if (!student) {
        return;
    }

    currentResultStudentIndex =
        studentIndex;

    const subjects =
        Array.isArray(student.subjects)
            ? student.subjects
            : [];

    const calculated =
        calculateStudentData(subjects);

    const percentage =
        calculated.percentage;

    const grade =
        calculated.grade;

    const result =
        calculated.result;

    let highestMark = 0;
    let lowestMark = 0;
    let averageMark = 0;

    if (subjects.length) {

        const marks =
            subjects.map(
                subject =>
                    Number(subject.marks)
            );

        highestMark =
            Math.max(...marks);

        lowestMark =
            Math.min(...marks);

        averageMark =
            marks.reduce(
                (sum, mark) =>
                    sum + mark,
                0
            ) / marks.length;
    }


    /* ================= RESULT INFO ================= */

    resultContent.innerHTML = `

        <div class="result-info">

            <div class="info-box">
                <strong>Student Name</strong>
                <span>
                    ${escapeHtml(student.name)}
                </span>
            </div>

            <div class="info-box">
                <strong>Roll Number</strong>
                <span>
                    ${escapeHtml(student.roll)}
                </span>
            </div>

        </div>


        <table class="result-table">

            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Maximum Marks</th>
                    <th>Result</th>
                </tr>
            </thead>

            <tbody>

                ${
                    subjects.map(subject => {

                        const subjectResult =
                            Number(subject.marks) >= 40
                                ? "PASS"
                                : "FAIL";

                        return `
                            <tr>

                                <td>
                                    ${escapeHtml(
                                        subject.name
                                    )}
                                </td>

                                <td>
                                    ${Number(
                                        subject.marks
                                    )}
                                </td>

                                <td>100</td>

                                <td>
                                    <span
                                        class="result-badge
                                        ${getResultClass(
                                            subjectResult
                                        )}"
                                    >
                                        ${subjectResult}
                                    </span>
                                </td>

                            </tr>
                        `;

                    }).join("")
                }

            </tbody>

        </table>


        <div class="result-summary">

            <div class="summary-box">
                <strong>Total Marks</strong>
                <span>
                    ${calculated.totalMarks}
                </span>
            </div>

            <div class="summary-box">
                <strong>Maximum Marks</strong>
                <span>
                    ${calculated.maximumMarks}
                </span>
            </div>

            <div class="summary-box">
                <strong>Percentage</strong>
                <span>
                    ${percentage.toFixed(2)}%
                </span>
            </div>

            <div class="summary-box">
                <strong>Grade</strong>
                <span>
                    <span
                        class="grade-badge
                        ${getGradeClass(grade)}"
                    >
                        ${grade}
                    </span>
                </span>
            </div>

        </div>


        <div class="final-result-box">

            <strong>Final Result</strong>

            <span
                class="result-badge
                ${getResultClass(result)}"
            >
                ${result}
            </span>

        </div>
    `;


    /* ================= PERFORMANCE SUMMARY ================= */

    summarySubjects.textContent =
        subjects.length;

    summaryHighest.textContent =
        subjects.length
            ? highestMark
            : 0;

    summaryLowest.textContent =
        subjects.length
            ? lowestMark
            : 0;

    summaryAverage.textContent =
        subjects.length
            ? averageMark.toFixed(2)
            : 0;


    /* ================= CHART ================= */

    renderPerformanceChart(subjects);


    /* ================= SHOW RESULT ================= */

    resultSection.hidden = false;

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* ================= SUBJECT PERFORMANCE CHART ================= */

function renderPerformanceChart(subjects) {

    performanceChart.innerHTML = "";

    if (!subjects.length) {

        performanceChart.innerHTML = `
            <p class="chart-empty">
                No subject data available.
            </p>
        `;

        return;
    }

    subjects.forEach(subject => {

        const marks =
            Number(subject.marks);

        const row =
            document.createElement("div");

        row.className = "chart-row";

        row.innerHTML = `

            <div class="chart-label">
                ${escapeHtml(subject.name)}
            </div>

            <div class="chart-track">

                <div
                    class="chart-fill"
                    style="width:${marks}%"
                ></div>

            </div>

            <div class="chart-value">
                ${marks}/100
            </div>

        `;

        performanceChart.appendChild(row);
    });
}


/* ================= SUBJECT ANALYSIS ================= */

function renderSubjectAnalysis() {

    subjectAnalysisBody.innerHTML = "";

    if (!studentRecords.length) {

        noSubjectAnalysisMessage.style.display =
            "block";

        return;
    }

    const subjectMap = {};

    studentRecords.forEach(student => {

        const subjects =
            Array.isArray(student.subjects)
                ? student.subjects
                : [];

        subjects.forEach(subject => {

            const subjectName =
                String(subject.name).trim();

            if (!subjectName) {
                return;
            }

            if (!subjectMap[subjectName]) {

                subjectMap[subjectName] = [];
            }

            subjectMap[subjectName].push(
                Number(subject.marks)
            );
        });
    });


    const subjectNames =
        Object.keys(subjectMap).sort(
            (a, b) =>
                a.localeCompare(b)
        );


    if (!subjectNames.length) {

        noSubjectAnalysisMessage.style.display =
            "block";

        return;
    }


    noSubjectAnalysisMessage.style.display =
        "none";


    subjectNames.forEach(subjectName => {

        const marks =
            subjectMap[subjectName];

        const average =
            marks.reduce(
                (sum, mark) =>
                    sum + mark,
                0
            ) / marks.length;

        const highest =
            Math.max(...marks);

        const lowest =
            Math.min(...marks);

        const passed =
            marks.filter(
                mark => mark >= 40
            ).length;

        const failed =
            marks.filter(
                mark => mark < 40
            ).length;


        const row =
            document.createElement("tr");

        row.innerHTML = `

            <td>
                <strong>
                    ${escapeHtml(subjectName)}
                </strong>
            </td>

            <td>
                <span class="average-badge">
                    ${average.toFixed(2)}
                </span>
            </td>

            <td>
                <span class="highest-badge">
                    ${highest}
                </span>
            </td>

            <td>
                <span class="lowest-badge">
                    ${lowest}
                </span>
            </td>

            <td>
                <span class="count-pass">
                    ${passed}
                </span>
            </td>

            <td>
                <span class="count-fail">
                    ${failed}
                </span>
            </td>

            <td>
                ${marks.length}
            </td>

        `;

        subjectAnalysisBody.appendChild(row);
    });
}


/* ================= CLASS PERFORMANCE CHART ================= */

function renderClassPerformanceChart() {

    classPerformanceChart.innerHTML = "";

    if (!studentRecords.length) {

        noClassPerformanceMessage.style.display =
            "block";

        return;
    }

    noClassPerformanceMessage.style.display =
        "none";


    const records =
        studentRecords.map(
            (student, index) => {

                const subjects =
                    Array.isArray(student.subjects)
                        ? student.subjects
                        : [];

                const calculated =
                    calculateStudentData(subjects);

                return {
                    index: index,
                    name: student.name,
                    roll: student.roll,
                    percentage:
                        calculated.percentage
                };
            }
        );


    records.sort(
        (a, b) =>
            b.percentage -
            a.percentage
    );


    records.forEach(record => {

        const row =
            document.createElement("div");

        row.className =
            "class-chart-row";


        row.innerHTML = `

            <div class="class-chart-student">

                ${escapeHtml(record.name)}

                <small>
                    (${escapeHtml(record.roll)})
                </small>

            </div>


            <div class="class-chart-track">

                <div
                    class="class-chart-fill"
                    style="width:${record.percentage}%"
                ></div>

            </div>


            <div class="class-chart-value">
                ${record.percentage.toFixed(2)}%
            </div>

        `;


        classPerformanceChart.appendChild(row);
    });
}


/* ================= RESET FORM ================= */

function resetForm() {

    studentForm.reset();

    editingStudentIndex = null;

    formTitle.textContent =
        "➕ Add Student Result";

    submitButton.textContent =
        "📊 Calculate Result";

    cancelEditButton.hidden =
        true;
}


/* ================= ADD / UPDATE STUDENT ================= */

studentForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const name =
            studentNameInput.value.trim();

        const roll =
            rollNumberInput.value.trim();

        const subjectText =
            subjectsInput.value.trim();


        if (!name) {

            alert(
                "Please enter the student name."
            );

            studentNameInput.focus();

            return;
        }


        if (!roll) {

            alert(
                "Please enter the roll number."
            );

            rollNumberInput.focus();

            return;
        }


        if (!subjectText) {

            alert(
                "Please enter subject marks."
            );

            subjectsInput.focus();

            return;
        }


        let subjects;

        try {

            subjects =
                parseSubjects(subjectText);

        } catch (error) {

            alert(error.message);

            return;
        }


        const calculated =
            calculateStudentData(subjects);


        /* ================= ADD ================= */

        if (editingStudentIndex === null) {

            const duplicate =
                studentRecords.some(
                    student =>
                        String(student.roll)
                            .trim()
                            .toLowerCase()
                        ===
                        roll.toLowerCase()
                );


            if (duplicate) {

                alert(
                    "A student with this roll number already exists."
                );

                rollNumberInput.focus();

                return;
            }


            studentRecords.push({

                name: name,

                roll: roll,

                subjects: subjects,

                totalMarks:
                    calculated.totalMarks,

                maximumMarks:
                    calculated.maximumMarks,

                percentage:
                    calculated.percentage,

                grade:
                    calculated.grade,

                result:
                    calculated.result
            });


            saveRecords();


            alert(
                "Student result added successfully!"
            );
        }


        /* ================= UPDATE ================= */

        else {

            const duplicate =
                studentRecords.some(
                    (student, index) =>
                        index !== editingStudentIndex &&
                        String(student.roll)
                            .trim()
                            .toLowerCase()
                        ===
                        roll.toLowerCase()
                );


            if (duplicate) {

                alert(
                    "Another student already has this roll number."
                );

                rollNumberInput.focus();

                return;
            }


            studentRecords[
                editingStudentIndex
            ] = {

                name: name,

                roll: roll,

                subjects: subjects,

                totalMarks:
                    calculated.totalMarks,

                maximumMarks:
                    calculated.maximumMarks,

                percentage:
                    calculated.percentage,

                grade:
                    calculated.grade,

                result:
                    calculated.result
            };


            saveRecords();


            currentResultStudentIndex =
                editingStudentIndex;


            alert(
                "Student result updated successfully!"
            );
        }


        resetForm();

        renderStudentRecords();

        updateDashboard();

        renderTopPerformers();

        renderSubjectAnalysis();

        renderClassPerformanceChart();
    }
);


/* ================= CANCEL EDIT ================= */

cancelEditButton.addEventListener(
    "click",
    function () {

        resetForm();
    }
);


/* ================= RENDER STUDENT RECORDS ================= */

function renderStudentRecords() {

    studentRecordsBody.innerHTML = "";


    const searchText =
        searchInput.value
            .trim()
            .toLowerCase();


    const selectedResult =
        resultFilter.value;


    const selectedGrade =
        gradeFilter.value;


    const selectedSort =
        sortSelect.value;


    let records =
        studentRecords.map(
            (student, index) => {

                const subjects =
                    Array.isArray(student.subjects)
                        ? student.subjects
                        : [];

                const calculated =
                    calculateStudentData(subjects);

                return {
                    ...student,
                    index: index,
                    subjects: subjects,
                    ...calculated
                };
            }
        );


    /* ================= SEARCH ================= */

    if (searchText) {

        records =
            records.filter(student => {

                const name =
                    String(student.name)
                        .toLowerCase();

                const roll =
                    String(student.roll)
                        .toLowerCase();

                return (
                    name.includes(searchText) ||
                    roll.includes(searchText)
                );
            });
    }


    /* ================= RESULT FILTER ================= */

    if (selectedResult !== "ALL") {

        records =
            records.filter(
                student =>
                    student.result ===
                    selectedResult
            );
    }


    /* ================= GRADE FILTER ================= */

    if (selectedGrade !== "ALL") {

        records =
            records.filter(
                student =>
                    student.grade ===
                    selectedGrade
            );
    }


    /* ================= SORT ================= */

    if (selectedSort === "nameAsc") {

        records.sort(
            (a, b) =>
                String(a.name)
                    .localeCompare(
                        String(b.name)
                    )
        );
    }


    else if (selectedSort === "nameDesc") {

        records.sort(
            (a, b) =>
                String(b.name)
                    .localeCompare(
                        String(a.name)
                    )
        );
    }


    else if (
        selectedSort ===
        "percentageHigh"
    ) {

        records.sort(
            (a, b) =>
                b.percentage -
                a.percentage
        );
    }


    else if (
        selectedSort ===
        "percentageLow"
    ) {

        records.sort(
            (a, b) =>
                a.percentage -
                b.percentage
        );
    }


    else if (
        selectedSort ===
        "grade"
    ) {

        const gradeOrder = {
            "A+": 1,
            "A": 2,
            "B": 3,
            "C": 4,
            "D": 5,
            "F": 6
        };

        records.sort(
            (a, b) =>
                gradeOrder[a.grade] -
                gradeOrder[b.grade]
        );
    }


    /* ================= EMPTY ================= */

    if (!records.length) {

        noRecordsMessage.style.display =
            "block";

        return;
    }


    noRecordsMessage.style.display =
        "none";


    /* ================= TABLE ================= */

    records.forEach(student => {

        const row =
            document.createElement("tr");


        const subjectsCount =
            student.subjects.length;


        row.innerHTML = `

            <td>
                ${escapeHtml(student.roll)}
            </td>

            <td>
                <strong>
                    ${escapeHtml(student.name)}
                </strong>
            </td>

            <td>
                ${subjectsCount}
            </td>

            <td>
                ${student.totalMarks}
            </td>

            <td>
                ${student.maximumMarks}
            </td>

            <td>
                ${student.percentage.toFixed(2)}%
            </td>

            <td>
                <span
                    class="grade-badge
                    ${getGradeClass(
                        student.grade
                    )}"
                >
                    ${student.grade}
                </span>
            </td>

            <td>
                <span
                    class="result-badge
                    ${getResultClass(
                        student.result
                    )}"
                >
                    ${student.result}
                </span>
            </td>

            <td class="actions-cell">

                <button
                    type="button"
                    class="view-button"
                    onclick="viewStudent(${student.index})"
                >
                    👁️ View
                </button>

                <button
                    type="button"
                    class="edit-button"
                    onclick="editStudent(${student.index})"
                >
                    ✏️ Edit
                </button>

                <button
                    type="button"
                    class="delete-button"
                    onclick="deleteStudent(${student.index})"
                >
                    🗑️ Delete
                </button>

            </td>
        `;


        studentRecordsBody.appendChild(row);
    });
}


/* ================= VIEW STUDENT ================= */

function viewStudent(index) {

    const student =
        studentRecords[index];

    if (!student) {
        return;
    }

    displayResult(
        student,
        index
    );
}


/* ================= EDIT STUDENT ================= */

function editStudent(index) {

    const student =
        studentRecords[index];

    if (!student) {
        return;
    }


    editingStudentIndex =
        index;


    studentNameInput.value =
        student.name;


    rollNumberInput.value =
        student.roll;


    subjectsInput.value =
        student.subjects
            .map(
                subject =>
                    `${subject.name} - ${subject.marks}`
            )
            .join("\n");


    formTitle.textContent =
        "✏️ Edit Student Result";


    submitButton.textContent =
        "🔄 Update Result";


    cancelEditButton.hidden =
        false;


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* ================= DELETE STUDENT ================= */

function deleteStudent(index) {

    const student =
        studentRecords[index];

    if (!student) {
        return;
    }


    const confirmed =
        confirm(
            `Are you sure you want to delete the record of ${student.name}?`
        );


    if (!confirmed) {
        return;
    }


    studentRecords.splice(
        index,
        1
    );


    saveRecords();


    if (
        editingStudentIndex !== null
    ) {

        if (
            editingStudentIndex === index
        ) {

            resetForm();

        } else if (
            editingStudentIndex > index
        ) {

            editingStudentIndex--;
        }
    }


    if (
        currentResultStudentIndex === index
    ) {

        currentResultStudentIndex =
            null;

        resultSection.hidden =
            true;

    } else if (
        currentResultStudentIndex >
        index
    ) {

        currentResultStudentIndex--;
    }


    renderStudentRecords();

    updateDashboard();

    renderTopPerformers();

    renderSubjectAnalysis();

    renderClassPerformanceChart();
}


/* ================= DASHBOARD ================= */

function updateDashboard() {

    if (!studentRecords.length) {

        totalStudents.textContent = "0";

        averagePercentage.textContent =
            "0%";

        highestPercentage.textContent =
            "0%";

        lowestPercentage.textContent =
            "0%";

        passedStudents.textContent =
            "0";

        failedStudents.textContent =
            "0";

        updateGradeDistribution();

        return;
    }


    const calculatedRecords =
        studentRecords.map(student => {

            const subjects =
                Array.isArray(student.subjects)
                    ? student.subjects
                    : [];

            return calculateStudentData(
                subjects
            );
        });


    const percentages =
        calculatedRecords.map(
            record =>
                record.percentage
        );


    const total =
        percentages.reduce(
            (sum, percentage) =>
                sum + percentage,
            0
        );


    const average =
        total /
        percentages.length;


    const highest =
        Math.max(...percentages);


    const lowest =
        Math.min(...percentages);


    const passed =
        calculatedRecords.filter(
            record =>
                record.result === "PASS"
        ).length;


    const failed =
        calculatedRecords.filter(
            record =>
                record.result === "FAIL"
        ).length;


    totalStudents.textContent =
        studentRecords.length;


    averagePercentage.textContent =
        `${average.toFixed(2)}%`;


    highestPercentage.textContent =
        `${highest.toFixed(2)}%`;


    lowestPercentage.textContent =
        `${lowest.toFixed(2)}%`;


    passedStudents.textContent =
        passed;


    failedStudents.textContent =
        failed;


    updateGradeDistribution();
}


/* ================= GRADE DISTRIBUTION ================= */

function updateGradeDistribution() {

    const counts = {
        "A+": 0,
        "A": 0,
        "B": 0,
        "C": 0,
        "D": 0,
        "F": 0
    };


    studentRecords.forEach(student => {

        const subjects =
            Array.isArray(student.subjects)
                ? student.subjects
                : [];

        const calculated =
            calculateStudentData(
                subjects
            );

        if (
            counts.hasOwnProperty(
                calculated.grade
            )
        ) {

            counts[
                calculated.grade
            ]++;
        }
    });


    gradeAPlus.textContent =
        counts["A+"];

    gradeA.textContent =
        counts["A"];

    gradeB.textContent =
        counts["B"];

    gradeC.textContent =
        counts["C"];

    gradeD.textContent =
        counts["D"];

    gradeF.textContent =
        counts["F"];
}


/* ================= TOP PERFORMERS ================= */

function renderTopPerformers() {

    topPerformersBody.innerHTML = "";


    if (!studentRecords.length) {

        noTopPerformersMessage.style.display =
            "block";

        return;
    }


    noTopPerformersMessage.style.display =
        "none";


    const records =
        studentRecords.map(
            (student, index) => {

                const subjects =
                    Array.isArray(student.subjects)
                        ? student.subjects
                        : [];

                const calculated =
                    calculateStudentData(
                        subjects
                    );

                return {
                    ...student,
                    index: index,
                    ...calculated
                };
            }
        );


    records.sort(
        (a, b) =>
            b.percentage -
            a.percentage
    );


    records.forEach(
        (student, position) => {

            const rank =
                position + 1;


            let rankDisplay =
                String(rank);


            if (rank === 1) {
                rankDisplay = "🥇";
            } else if (rank === 2) {
                rankDisplay = "🥈";
            } else if (rank === 3) {
                rankDisplay = "🥉";
            }


            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>
                    <strong>
                        ${rankDisplay}
                    </strong>
                </td>

                <td>
                    ${escapeHtml(
                        student.name
                    )}
                </td>

                <td>
                    ${escapeHtml(
                        student.roll
                    )}
                </td>

                <td>
                    <strong>
                        ${student.percentage.toFixed(2)}%
                    </strong>
                </td>

                <td>
                    <span
                        class="grade-badge
                        ${getGradeClass(
                            student.grade
                        )}"
                    >
                        ${student.grade}
                    </span>
                </td>

                <td>
                    <span
                        class="result-badge
                        ${getResultClass(
                            student.result
                        )}"
                    >
                        ${student.result}
                    </span>
                </td>

            `;


            topPerformersBody.appendChild(row);
        }
    );
}


/* ================= SEARCH / FILTER / SORT ================= */

searchInput.addEventListener(
    "input",
    renderStudentRecords
);

resultFilter.addEventListener(
    "change",
    renderStudentRecords
);

gradeFilter.addEventListener(
    "change",
    renderStudentRecords
);

sortSelect.addEventListener(
    "change",
    renderStudentRecords
);


/* ================= CLOSE RESULT ================= */

closeResultButton.addEventListener(
    "click",
    function () {

        resultSection.hidden =
            true;

        currentResultStudentIndex =
            null;
    }
);


/* ================= PRINT RESULT ================= */

printResultButton.addEventListener(
    "click",
    function () {

        if (resultSection.hidden) {

            alert(
                "Please view a student result first."
            );

            return;
        }

        window.print();
    }
);


/* ================= GET CURRENT DISPLAYED STUDENT ================= */

function getCurrentDisplayedStudent() {

    if (
        currentResultStudentIndex !== null &&
        studentRecords[
            currentResultStudentIndex
        ]
    ) {

        return studentRecords[
            currentResultStudentIndex
        ];
    }


    return null;
}


/* ================= DOWNLOAD RESULT REPORT ================= */

function downloadResultReport() {

    if (
        editingStudentIndex !== null
    ) {

        alert(
            "Please finish editing the student record before downloading the report."
        );

        return;
    }


    if (resultSection.hidden) {

        alert(
            "Please view a student result first."
        );

        return;
    }


    const student =
        getCurrentDisplayedStudent();


    if (!student) {

        alert(
            "Unable to find the selected student record."
        );

        return;
    }


    const subjects =
        Array.isArray(student.subjects)
            ? student.subjects
            : [];


    const calculated =
        calculateStudentData(
            subjects
        );


    const marks =
        subjects.map(
            subject =>
                Number(subject.marks)
        );


    const highest =
        marks.length
            ? Math.max(...marks)
            : 0;


    const lowest =
        marks.length
            ? Math.min(...marks)
            : 0;


    const average =
        marks.length
            ? marks.reduce(
                (sum, mark) =>
                    sum + mark,
                0
            ) / marks.length
            : 0;


    const passedSubjects =
        subjects.filter(
            subject =>
                Number(subject.marks) >= 40
        ).length;


    const safeName =
        String(student.name)
            .replace(
                /[^a-z0-9]/gi,
                "_"
            );


    const reportHtml = `

<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
>

<title>
    Student Result - ${escapeHtml(student.name)}
</title>

<style>

body {
    font-family: Arial, Helvetica, sans-serif;
    background: #f4f7fb;
    margin: 0;
    padding: 30px;
    color: #1f2937;
}

.report {
    max-width: 900px;
    margin: auto;
    background: white;
    padding: 35px;
    border-radius: 15px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.08);
}

h1 {
    text-align: center;
    color: #172554;
    margin-bottom: 5px;
}

.subtitle {
    text-align: center;
    color: #6b7280;
    margin-bottom: 30px;
}

.info {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
    margin-bottom: 25px;
}

.info-box {
    padding: 15px;
    background: #f8fafc;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
}

.info-box strong {
    display: block;
    color: #6b7280;
    margin-bottom: 5px;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
}

th {
    background: #172554;
    color: white;
    padding: 12px;
    text-align: left;
}

td {
    padding: 11px;
    border-bottom: 1px solid #e5e7eb;
}

.summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-top: 25px;
}

.summary-box {
    padding: 15px;
    background: #f8fafc;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
}

.summary-box strong {
    display: block;
    color: #6b7280;
    margin-bottom: 5px;
}

.summary-box span {
    font-size: 20px;
    font-weight: bold;
}

.final {
    margin-top: 25px;
    padding: 18px;
    text-align: center;
    border-radius: 10px;
    background: #f8fafc;
}

.footer {
    text-align: center;
    color: #777;
    margin-top: 30px;
    font-size: 13px;
}

@media (max-width: 600px) {

    body {
        padding: 10px;
    }

    .report {
        padding: 20px;
    }

    .info,
    .summary {
        grid-template-columns: 1fr;
    }

    table {
        font-size: 13px;
    }

}

@media print {

    body {
        background: white;
        padding: 0;
    }

    .report {
        box-shadow: none;
        max-width: none;
    }

}

</style>

</head>

<body>

<div class="report">

<h1>
    Student Performance Report
</h1>

<p class="subtitle">
    Student Performance Management System
</p>


<div class="info">

    <div class="info-box">

        <strong>
            Student Name
        </strong>

        ${escapeHtml(student.name)}

    </div>


    <div class="info-box">

        <strong>
            Roll Number
        </strong>

        ${escapeHtml(student.roll)}

    </div>

</div>


<h2>
    Subject-wise Performance
</h2>


<table>

<thead>

<tr>

<th>
    Subject
</th>

<th>
    Marks
</th>

<th>
    Maximum
</th>

<th>
    Result
</th>

</tr>

</thead>


<tbody>

${
    subjects.map(subject => {

        const subjectResult =
            Number(subject.marks) >= 40
                ? "PASS"
                : "FAIL";

        return `

<tr>

<td>
    ${escapeHtml(subject.name)}
</td>

<td>
    ${Number(subject.marks)}
</td>

<td>
    100
</td>

<td>
    ${subjectResult}
</td>

</tr>

`;

    }).join("")
}

</tbody>

</table>


<div class="summary">

    <div class="summary-box">
        <strong>Total Marks</strong>
        <span>
            ${calculated.totalMarks}
        </span>
    </div>

    <div class="summary-box">
        <strong>Maximum Marks</strong>
        <span>
            ${calculated.maximumMarks}
        </span>
    </div>

    <div class="summary-box">
        <strong>Percentage</strong>
        <span>
            ${calculated.percentage.toFixed(2)}%
        </span>
    </div>

    <div class="summary-box">
        <strong>Grade</strong>
        <span>
            ${calculated.grade}
        </span>
    </div>

</div>


<div class="final">

    <strong>
        Final Result:
    </strong>

    ${calculated.result}

    <br><br>

    Subjects Passed:
    ${passedSubjects} / ${subjects.length}

    <br>

    Highest Subject Mark:
    ${highest}

    <br>

    Lowest Subject Mark:
    ${lowest}

    <br>

    Average Subject Mark:
    ${average.toFixed(2)}

</div>


<div class="footer">

    Generated by Student Performance Management System

</div>

</div>

</body>

</html>

`;


    const blob =
        new Blob(
            [reportHtml],
            {
                type: "text/html;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;

    link.download =
        `Student_Result_Report_${safeName}.html`;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}


/* ================= DOWNLOAD REPORT BUTTON ================= */

downloadReportButton.addEventListener(
    "click",
    downloadResultReport
);


/* ================= EXPORT CSV ================= */

exportCsvButton.addEventListener(
    "click",
    function () {

        if (!studentRecords.length) {

            alert(
                "There are no student records to export."
            );

            return;
        }


        const headers = [
            "Roll Number",
            "Student Name",
            "Subjects",
            "Total Marks",
            "Maximum Marks",
            "Percentage",
            "Grade",
            "Result"
        ];


        const rows =
            studentRecords.map(student => {

                const subjects =
                    Array.isArray(student.subjects)
                        ? student.subjects
                        : [];


                const calculated =
                    calculateStudentData(
                        subjects
                    );


                const subjectText =
                    subjects
                        .map(
                            subject =>
                                `${subject.name}: ${subject.marks}`
                        )
                        .join("; ");


                return [
                    student.roll,
                    student.name,
                    subjectText,
                    calculated.totalMarks,
                    calculated.maximumMarks,
                    calculated.percentage.toFixed(2),
                    calculated.grade,
                    calculated.result
                ];
            });


        const csvRows = [
            headers,
            ...rows
        ];


        const csv =
            csvRows
                .map(row =>
                    row
                        .map(value => {

                            const text =
                                String(value);

                            return `"${text.replace(
                                /"/g,
                                '""'
                            )}"`;

                        })
                        .join(",")
                )
                .join("\n");


        const blob =
            new Blob(
                [
                    "\uFEFF" + csv
                ],
                {
                    type:
                        "text/csv;charset=utf-8;"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");


        link.href = url;

        link.download =
            "student_performance_records.csv";


        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }
);


/* ================= INITIAL LOAD ================= */

repairStudentRecords();

renderStudentRecords();

updateDashboard();

renderTopPerformers();

renderSubjectAnalysis();

renderClassPerformanceChart();