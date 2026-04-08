import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student.html',
  styleUrls: ['./student.css']
})
export class Student implements OnInit {

  student: any = {};
  students: any[] = [];
  file!: File;
  editMode = false;

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.getAll();
  }

  // FILE SELECT
  onFileSelect(event: any) {
    const selectedFile = event.target.files[0];

    if (selectedFile) {
      const allowedTypes = ['image/png', 'image/jpeg', 'application/pdf'];

      if (!allowedTypes.includes(selectedFile.type)) {
        alert("Please upload only png, jpg, or pdf file");
        event.target.value = "";
        return;
      }

      this.file = selectedFile;
    }
  }

  // ONLY TEXT
  onlyText(event: any) {
    let char = String.fromCharCode(event.keyCode);
    if (!/^[a-zA-Z ]+$/.test(char)) {
      event.preventDefault();
      alert("Only characters allowed");
    }
  }

  // ONLY NUMBER
  onlyNumber(event: any) {
    let char = String.fromCharCode(event.keyCode);

    if (!/^[0-9]+$/.test(char)) {
      event.preventDefault();
    }

    if (this.student.phone && this.student.phone.length >= 10) {
      event.preventDefault();
      alert("Only 10 digits allowed");
    }
  }

  // EMAIL VALIDATION
  validateEmail() {
    let email = this.student.email;

    if (!email) return;

    let pattern = /^[a-zA-Z0-9._]+@[a-zA-Z]+\.(com|in|org)$/i;

    if (!pattern.test(email)) {
      alert("Please enter valid email");
      this.student.email = "";
      return;
    }

    let duplicate = this.students.find(s =>
      s.email === email && s.id !== this.student.id
    );

    if (duplicate) {
      alert("Please use another email");
      this.student.email = "";
    }
  }

  // PHONE VALIDATION
  validatePhone() {
    let phone = this.student.phone;

    if (!phone) return;

    if (!/^[6-9]/.test(phone)) {
      alert("invalid number");
      this.student.phone = "";
    }
  }

  // SAVE (ADD + UPDATE)
  saveStudent(form: any) {

    if (form.invalid) {
      alert("Please fill all details");
      return;
    }

    if (this.student.phone.length != 10) {
      alert("Enter 10 digit number");
      return;
    }

    if (!/^[6-9]/.test(this.student.phone)) {
      alert("invalid number");
      return;
    }

    // ✅ UPDATE
    if (this.editMode) {

      this.http.put(`http://localhost:8080/students/${this.student.id}`, this.student)
        .subscribe({
          next: () => {
            let index = this.students.findIndex(s => s.id === this.student.id);

            if (index !== -1) {
              this.students[index] = { ...this.student };
            }

            form.reset();
            this.student = {};
            this.editMode = false;

            Swal.fire({
              title: "Updated Successfully!",
              icon: "success",
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: (err) => {
            console.error("Error updating student:", err);
            alert("Failed to update data. Please check if your backend at http://localhost:8080 is running and whether CORS is enabled.");
          }
        });

    }
    // ✅ ADD
    else {

      if (!this.file) {
        alert("Please upload image");
        return;
      }

      let duplicate = this.students.find(s =>
        s.email === this.student.email || s.phone === this.student.phone
      );

      if (duplicate) {
        alert("Use another email or number");
        return;
      }

      let formData = new FormData();
      formData.append("name", this.student.name);
      formData.append("email", this.student.email);
      formData.append("phone", this.student.phone);
      formData.append("city", this.student.city);
      formData.append("country", this.student.country);
      formData.append("file", this.file);

      this.http.post("http://localhost:8080/students/add", formData)
        .subscribe({
          next: () => {
            this.getAll();
            form.reset();
            this.student = {};
            this.file = undefined as any;

            // visually reset file input
            let fileInput = document.querySelector('.file-input') as HTMLInputElement;
            if (fileInput) fileInput.value = '';

            Swal.fire({
              title: "Added Successfully!",
              icon: "success",
              timer: 1500,
              showConfirmButton: false
            });

            this.cdr.detectChanges();          },
          error: (err) => {
            console.error("Error adding student:", err);
            alert("Failed to add data. Please check if your backend at http://localhost:8080 is running and whether CORS is enabled.");
          }
        });
    }
  }

  // GET ALL
  getAll() {
    this.http.get<any[]>("http://localhost:8080/students")
      .subscribe({
        next: (res) => {
          let deletedIds = JSON.parse(localStorage.getItem("deletedIds") || "[]");
          this.students = res.filter(s => !deletedIds.includes(s.id));
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error("Error fetching students:", err);
          // alert("Failed to load data. Please check if your backend at http://localhost:8080 is running and CORS is enabled.");
        }
      });
  }

  // DELETE (UI + localStorage)
  deleteStudent(id: number, index: number) {
    Swal.fire({
      title: "Are you sure?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "OK",
      cancelButtonText: "Cancel"
    }).then((result) => {
      if (result.isConfirmed) {
        this.students.splice(index, 1);

        let deletedIds = JSON.parse(localStorage.getItem("deletedIds") || "[]");
        deletedIds.push(id);
        localStorage.setItem("deletedIds", JSON.stringify(deletedIds));

        this.cdr.detectChanges(); // Force UI update since SweetAlert is outside NgZone
      }
    });
  }

  // CANCEL EDIT
  cancelEdit(form: any) {
    this.editMode = false;
    this.student = {};
    form.reset();
  }

  // EDIT
  editStudent(s: any) {
    this.student = { ...s };
    this.editMode = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}


