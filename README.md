# Credit Risk Evaluation using Apache Spark MLlib

## 📌 Project Overview

This project was developed to evaluate credit risk using **Apache Spark MLlib**.  
The system predicts whether a loan applicant is likely to default based on financial and personal attributes.  
It demonstrates the integration of **big data processing**, **machine learning**, and a **modern web-based frontend** for analysis and visualization.

The project was developed as part of the **Pre-Final Year B.Tech (Artificial Intelligence & Data Science)** academic requirement.

---

## ℹ️ Project Information

- **Project Name:** Credit Risk Evaluation using Apache Spark MLlib  
- **Domain:** Big Data Analytics & Machine Learning  
- **Developer:** Manisha R  

---

## 🛠️ How Can I Edit This Code?

You can edit and extend this project in multiple ways depending on your workflow.

### ✅ Use Your Preferred IDE (Recommended)

You can work locally using **Visual Studio Code** or any IDE of your choice.

---

## 📋 Prerequisites

- Node.js & npm  
- Python 3.10  
- Apache Spark  
- Java (JDK 11 or JDK 17)  

---

## ▶️ Steps to Run Locally

```bash
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd <YOUR_PROJECT_NAME>

# Step 3: Install frontend dependencies
npm install

# Step 4: Start the React development server
npm run dev
```

## 🌐 Frontend URL

http://localhost:8080/

## ⚙️ Running the Spark ML Job

Navigate to the Spark jobs directory and execute the PySpark file:

```bash
cd spark_jobs
spark-submit credit_risk_spark_job.py
```

## 📊 Spark Web UI

http://localhost:4041

This interface is used to monitor Spark job execution, stages, and resource usage.

---

## 🧰 Technologies Used

- **Apache Spark (PySpark MLlib)** – Big data processing and machine learning  
- **Python 3.10** – Backend and ML pipeline implementation  
- **React + TypeScript (Vite)** – Frontend development  
- **Tailwind CSS & shadcn/ui** – UI styling and components  
- **Chart.js / Recharts** – Data visualization  
- **Supabase** – Authentication and database services  

## 📂 Dataset

- CSV-based credit risk dataset  
- Contains applicant information such as **age, income, loan amount, interest rate, loan purpose, and loan status**  
- Used for training and evaluating the machine learning model  

---

## ⭐ Key Features

- Distributed data processing using Apache Spark  
- Machine learning–based credit risk prediction  
- Modular system design for scalability  
- Real-time Spark job monitoring via Spark Web UI  
- Interactive frontend dashboards for analytics  

---

## 🚀 Future Enhancements

- Integration of advanced ML models such as **Random Forest** and **XGBoost**  
- Real-time credit risk analysis using **Spark Streaming**  
- Cloud deployment for large-scale usage  
- Integration with real-world banking datasets  

## ✅ Conclusion

This project demonstrates how **Apache Spark MLlib** can be effectively used to build a scalable and efficient credit risk evaluation system.  
By combining **big data technologies**, **machine learning**, and **modern web development**, the system provides accurate predictions and meaningful insights suitable for financial applications.