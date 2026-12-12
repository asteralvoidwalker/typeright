
/* =========================================
   TYPERIGHT — LEARNING SYSTEM
   ========================================= */

   "use strict";

   /* ---------- STORAGE ---------- */
   
   const LearningStorage = {
       key: "typeright_learning_data",
   
       defaultData: {
           completedLessons: [],
           streak: 3,
           lastPracticeDate: null,
           courses: {
               fundamentals: 0,
               speed: 0,
               accuracy: 0,
               advanced: 0
           }
       },
   
       get() {
           try {
               const saved = localStorage.getItem(this.key);
   
               if (!saved) {
                   return structuredClone(this.defaultData);
               }
   
               return {
                   ...structuredClone(this.defaultData),
                   ...JSON.parse(saved)
               };
           } catch (error) {
               console.error("Learning data could not be loaded:", error);
               return structuredClone(this.defaultData);
           }
       },
   
       save(data) {
           localStorage.setItem(this.key, JSON.stringify(data));
       }
   };
   
   let learningData = LearningStorage.get();
   
   /* ---------- COURSE DATA ---------- */
   
   const courses = [
       {
           id: "fundamentals",
           title: "Typing Fundamentals",
           description: "Master the foundations of accurate typing.",
           category: "Beginner",
           level: "Beginner",
           lessons: 8,
           duration: "45 min",
           icon: "⌨",
           color: "blue",
           topics: [
               "Understanding your keyboard",
               "Home row positioning",
               "Finger placement",
               "Proper posture",
               "Basic typing exercises",
               "Uppercase letters",
               "Numbers and symbols",
               "Fundamentals assessment"
           ]
       },
       {
           id: "speed",
           title: "Speed Development",
           description: "Build faster typing habits and improve your rhythm.",
           category: "Intermediate",
           level: "Intermediate",
           lessons: 10,
           duration: "60 min",
           icon: "⚡",
           color: "purple",
           topics: [
               "Building typing rhythm",
               "Reducing hesitation",
               "Common word patterns",
               "Typing without looking",
               "Speed exercises",
               "Sentence flow",
               "Long-form typing",
               "Timed speed drills",
               "Speed consistency",
               "Speed assessment"
           ]
       },
       {
           id: "accuracy",
           title: "Precision Training",
           description: "Develop accuracy and reduce typing mistakes.",
           category: "Intermediate",
           level: "Intermediate",
           lessons: 8,
           duration: "50 min",
           icon: "◎",
           color: "green",
           topics: [
               "Accuracy fundamentals",
               "Understanding mistakes",
               "Common letter combinations",
               "Punctuation precision",
               "Capitalization accuracy",
               "Proofreading techniques",
               "Precision exercises",
               "Accuracy assessment"
           ]
       },
       {
           id: "advanced",
           title: "Advanced Typing",
           description: "Challenge yourself with professional typing exercises.",
           category: "Advanced",
           level: "Advanced",
           lessons: 12,
           duration: "90 min",
           icon: "✦",
           color: "orange",
           topics: [
               "Advanced vocabulary",
               "Complex sentences",
               "Professional documents",
               "Technical terminology",
               "Programming text",
               "Long paragraphs",
               "Advanced punctuation",
               "Extended typing sessions",
               "Consistency training",
               "Advanced speed drills",
               "Professional typing",
               "Final assessment"
           ]
       }
   ];
   
   /* ---------- DOM ELEMENTS ---------- */
   
   const elements = {
       completed: document.getElementById("lessons-completed"),
       streak: document.getElementById("learning-streak"),
       accuracy: document.getElementById("learning-accuracy"),
       progress: document.getElementById("learning-progress"),
       courseList: document.getElementById("course-list")
   };
   
   /* ---------- UTILITIES ---------- */
   
   function getCompletedCount() {
       return learningData.completedLessons.length;
   }
   
   function getTotalLessons() {
       return courses.reduce((total, course) => total + course.lessons, 0);
   }
   
   function getCourseProgress(course) {
       const completed = course.topics.filter((topic, index) =>
           learningData.completedLessons.includes(`${course.id}-${index}`)
       ).length;
   
       return {
           completed,
           percentage: Math.round((completed / course.lessons) * 100)
       };
   }
   
   function escapeHTML(value) {
       return String(value).replace(/[&<>"']/g, character => ({
           "&": "&amp;",
           "<": "&lt;",
           ">": "&gt;",
           '"': "&quot;",
           "'": "&#039;"
       })[character]);
   }
   
   /* ---------- DASHBOARD ---------- */
   
   function updateDashboard() {
       const completed = getCompletedCount();
       const total = getTotalLessons();
   
       const percentage = total
           ? Math.round((completed / total) * 100)
           : 0;
   
       if (elements.completed) {
           elements.completed.textContent = completed;
       }
   
       if (elements.streak) {
           elements.streak.textContent = learningData.streak;
       }
   
       if (elements.accuracy) {
           elements.accuracy.textContent = "—";
       }
   
       if (elements.progress) {
           if (elements.progress.tagName === "PROGRESS") {
               elements.progress.value = percentage;
           } else {
               elements.progress.style.width = `${percentage}%`;
           }
   
           elements.progress.setAttribute("aria-valuenow", percentage);
       }
   
       const progressText = document.getElementById("learning-progress-text");
   
       if (progressText) {
           progressText.textContent = `${percentage}% completed`;
       }
   
       LearningStorage.save(learningData);
   }
   
   /* ---------- COURSE RENDERING ---------- */
   
   function renderCourses(filter = "all") {
       if (!elements.courseList) return;
   
       const filteredCourses = courses.filter(course => {
           if (filter === "all") return true;
   
           return course.category.toLowerCase() === filter.toLowerCase();
       });
   
       if (filteredCourses.length === 0) {
           elements.courseList.innerHTML = `
               <div class="learning-empty">
                   <h3>No courses found</h3>
                   <p>Try selecting another category.</p>
               </div>
           `;
           return;
       }
   
       elements.courseList.innerHTML = filteredCourses.map(course => {
           const progress = getCourseProgress(course);
   
           return `
               <article class="course-card" data-course="${course.id}">
   
                   <div class="course-card-top">
                       <div class="course-icon ${course.color}">
                           ${course.icon}
                       </div>
   
                       <span class="course-level">
                           ${course.level}
                       </span>
                   </div>
   
                   <h3>${escapeHTML(course.title)}</h3>
   
                   <p>${escapeHTML(course.description)}</p>
   
                   <div class="course-meta">
                       <span>${course.lessons} lessons</span>
                       <span>${course.duration}</span>
                   </div>
   
                   <div class="course-progress-info">
                       <span>Progress</span>
                       <strong>${progress.percentage}%</strong>
                   </div>
   
                   <div class="course-progress-track">
                       <div
                           class="course-progress-fill"
                           style="width: ${progress.percentage}%"
                       ></div>
                   </div>
   
                   <button
                       class="course-button"
                       data-open-course="${course.id}"
                   >
                       ${progress.percentage === 100
                           ? "Review course"
                           : progress.completed > 0
                               ? "Continue learning"
                               : "Start learning"
                       }
                       <span>→</span>
                   </button>
   
               </article>
           `;
       }).join("");
   }
   
   /* ---------- LESSON MODAL ---------- */
   
   function openLesson(courseId) {
       const course = courses.find(item => item.id === courseId);
   
       if (!course) return;
   
       const completed = getCourseProgress(course);
   
       const nextIndex = course.topics.findIndex((topic, index) =>
           !learningData.completedLessons.includes(`${course.id}-${index}`)
       );
   
       const lessonIndex = nextIndex === -1 ? 0 : nextIndex;
   
       showLesson(course, lessonIndex);
   }
   
   function showLesson(course, lessonIndex) {
       const lessonId = `${course.id}-${lessonIndex}`;
       const isCompleted = learningData.completedLessons.includes(lessonId);
   
       const overlay = document.createElement("div");
       overlay.className = "learning-modal-overlay";
       overlay.id = "learning-modal";
   
       overlay.innerHTML = `
           <div class="learning-modal">
   
               <button class="learning-modal-close" aria-label="Close lesson">
                   ×
               </button>
   
               <span class="eyebrow">
                   ${escapeHTML(course.title)}
               </span>
   
               <div class="lesson-number">
                   LESSON ${lessonIndex + 1} / ${course.lessons}
               </div>
   
               <h2>${escapeHTML(course.topics[lessonIndex])}</h2>
   
               <p>
                   Practice this skill in your TypeRight typing test.
                   Focus on maintaining a comfortable rhythm and accurate
                   keystrokes.
               </p>
   
               <div class="lesson-tip">
                   <strong>Learning tip</strong>
                   <p>
                       Start slowly. Build accuracy first, then gradually
                       improve your speed.
                   </p>
               </div>
   
               <div class="lesson-modal-actions">
                   <button class="lesson-complete-button" ${isCompleted ? "disabled" : ""}>
                       ${isCompleted ? "Already completed ✓" : "Mark as completed"}
                   </button>
   
                   <button class="lesson-next-button">
                       ${lessonIndex === course.lessons - 1
                           ? "Finish course"
                           : "Next lesson →"
                       }
                   </button>
               </div>
   
           </div>
       `;
   
       document.body.appendChild(overlay);
   
       const closeButton = overlay.querySelector(".learning-modal-close");
       const completeButton = overlay.querySelector(".lesson-complete-button");
       const nextButton = overlay.querySelector(".lesson-next-button");
   
       closeButton.addEventListener("click", closeLesson);
   
       overlay.addEventListener("click", event => {
           if (event.target === overlay) closeLesson();
       });
   
       completeButton.addEventListener("click", () => {
           completeLesson(course, lessonIndex);
           completeButton.textContent = "Completed ✓";
           completeButton.disabled = true;
       });
   
       nextButton.addEventListener("click", () => {
           closeLesson();
   
           if (lessonIndex < course.lessons - 1) {
               showLesson(course, lessonIndex + 1);
           } else {
               showNotification("Course review completed!");
           }
       });
   
       document.addEventListener("keydown", handleEscape);
   }
   
   function closeLesson() {
       const modal = document.getElementById("learning-modal");
   
       if (modal) {
           modal.remove();
       }
   
       document.removeEventListener("keydown", handleEscape);
   }
   
   function handleEscape(event) {
       if (event.key === "Escape") {
           closeLesson();
       }
   }
   
   /* ---------- LESSON COMPLETION ---------- */
   
   function completeLesson(course, lessonIndex) {
       const lessonId = `${course.id}-${lessonIndex}`;
   
       if (learningData.completedLessons.includes(lessonId)) {
           return;
       }
   
       learningData.completedLessons.push(lessonId);
   
       updateDashboard();
       renderCourses();
   
       showNotification("Lesson completed! Great progress.");
   }
   
   /* ---------- COURSE FILTERS ---------- */
   
   function initializeFilters() {
       const filterButtons = document.querySelectorAll("[data-course-filter]");
   
       filterButtons.forEach(button => {
           button.addEventListener("click", () => {
               filterButtons.forEach(item => item.classList.remove("active"));
   
               button.classList.add("active");
   
               renderCourses(button.dataset.courseFilter);
           });
       });
   }
   
   /* ---------- COURSE INTERACTIONS ---------- */
   
   function initializeCourseInteractions() {
       elements.courseList?.addEventListener("click", event => {
           const button = event.target.closest("[data-open-course]");
   
           if (!button) return;
   
           openLesson(button.dataset.openCourse);
       });
   }
   
   /* ---------- DAILY PRACTICE ---------- */
   
   function initializeDailyPractice() {
       const practiceButton = document.getElementById("start-daily-practice");
   
       practiceButton?.addEventListener("click", () => {
           const today = new Date().toISOString().slice(0, 10);
   
           if (learningData.lastPracticeDate === today) {
               showNotification("You've already completed today's practice!");
               return;
           }
   
           learningData.lastPracticeDate = today;
           updateDashboard();
   
           showNotification("Daily practice started! Keep building your skills.");
       });
   }
   
   /* ---------- CONTINUE LEARNING ---------- */
   
   function initializeContinueLearning() {
       const button = document.getElementById("continue-learning");
   
       button?.addEventListener("click", () => {
           const nextCourse = courses.find(course =>
               getCourseProgress(course).percentage < 100
           );
   
           if (!nextCourse) {
               showNotification("You've completed every course!");
               return;
           }
   
           openLesson(nextCourse.id);
       });
   }
   
   /* ---------- NOTIFICATIONS ---------- */
   
   function showNotification(message) {
       let notification = document.getElementById("learning-notification");
   
       if (!notification) {
           notification = document.createElement("div");
           notification.id = "learning-notification";
           notification.className = "learning-notification";
   
           document.body.appendChild(notification);
       }
   
       notification.textContent = message;
       notification.classList.add("show");
   
       clearTimeout(showNotification.timeout);
   
       showNotification.timeout = setTimeout(() => {
           notification.classList.remove("show");
       }, 2500);
   }
   
   /* ---------- INITIALIZATION ---------- */
   
   function initializeLearningPage() {
       if (!document.body.classList.contains("learning-page")) return;
   
       updateDashboard();
       renderCourses();
       initializeFilters();
       initializeCourseInteractions();
       initializeDailyPractice();
       initializeContinueLearning();
   }
   
   document.addEventListener("DOMContentLoaded", initializeLearningPage);
   