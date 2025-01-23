import { Component, OnInit } from '@angular/core';
import { AbstractControl, AbstractControlOptions, Form, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ValidatorField } from '@app/helpers/ValidatorField';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss']
})
export class PerfilComponent implements OnInit {
  form!:FormGroup;

  constructor(private fb:FormBuilder) {}
  
  get f(): any { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }
    console.log(this.form.value);
  }
  ngOnInit() {
    this.validation();
  }
  private validation(): void {

    const formOptions: AbstractControlOptions = {
      validators: ValidatorField.MustMatch('senha', 'confirmeSenha')
    }
    this.form = this.fb.group({
      primeiroNome: ['',Validators.required],
      ultimoNome: ['',Validators.required],
      telefone: ['',Validators.required],
      descricao: ['',Validators.required],
      funcao: ['',Validators.required],
      titulo: ['',Validators.required],
      email: ['',
        [Validators.required, Validators.email],],
      //userName: ['',Validators.required],
      senha: ['',
        [Validators.required, Validators.minLength(6)]],
      confirmeSenha: ['',Validators.required], 
    },formOptions)

  }public resetForm(event: any): void {
    event.preventDefault();
    this.form.reset();
  }
  
  public cssValidator(campoForm: FormControl): any {
    return {'is-invalid': campoForm.errors && campoForm.touched};
  }

}
