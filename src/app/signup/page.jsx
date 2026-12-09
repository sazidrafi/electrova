"use client";
import { ComboBox, ListBox } from "@heroui/react";
import {
  Button,
  Description,
  FieldError,
  FieldGroup,
  Fieldset,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";

import { toast } from "@heroui/react";
import { FaGoogle } from "react-icons/fa";
import Link from "next/link";
import { signUp } from "../lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const SignUpPage = () => {
  const [role, setRole] = useState("");
  const router = useRouter();
  const onSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (!role) {
      toast.danger("Please select a user role");
      return;
    }
    const { name, email, password } = Object.fromEntries(formData.entries());

    try {
      // const { data, error } = await signUp.email({
      //   name,
      //   email,
      //   role,
      //   password,
      // });
      // if (error) {
      //   toast.danger("Signup Failed!", {
      //     description: error.message,
      //   });
      //   return;
      // }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name,
            email: email,
            role: role,
            password: password,
          }),
        },
      );

      // console.log("Signup data:", await res.json());
      const data = await res.json();

      //* age check koro user successfully create hoyeche ki na
      if (!data.success) {
        throw new Error(data.message || "Signup failed");
      }
      toast.success("Success!", {
        description: "Your account has been created successfully.",
      });
      router.push("/");
    } catch (error) {
      toast.danger("Something went wrong!", {
        description: error.message || "Please try again.",
      });
    }
  };
  return (
    <div className="container mx-auto m-10 min-h-120">
      <div className="bg-gray-200 dark:bg-gray-800 rounded-2xl max-w-full p-6">
        <div className="flex justify-center">
          <Form className="w-full max-w-120" onSubmit={onSubmit}>
            <Fieldset>
              <Fieldset.Legend className="text-3xl text-center m-5">
                Create New Account
              </Fieldset.Legend>
              <Description className="text-base ">
                Register and explore new Technologies
              </Description>
              <FieldGroup>
                <TextField
                  isRequired
                  name="name"
                  validate={(value) => {
                    if (value.length < 3) {
                      return "Name must be at least 3 characters";
                    }
                    return null;
                  }}
                >
                  <Label>Name</Label>
                  <Input placeholder="Enter you full name" />
                  <FieldError />
                </TextField>

                <TextField
                  isRequired
                  name="email"
                  type="email"
                  validate={(value) => {
                    if (
                      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)
                    ) {
                      return "Please enter a valid email address";
                    }
                    return null;
                  }}
                >
                  <Label>Email</Label>
                  <Input placeholder="you@example.com" />
                  <FieldError />
                </TextField>

                <ComboBox className="w-[256px]" value={role} onChange={setRole}>
                  <Label>User Role</Label>
                  <ComboBox.InputGroup>
                    <Input placeholder="Select Role..." />
                    <ComboBox.Trigger />
                  </ComboBox.InputGroup>
                  <ComboBox.Popover>
                    <ListBox>
                      <ListBox.Item id="User" textValue="User">
                        User
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                      <ListBox.Item id="Admin" textValue="Admin">
                        Admin
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    </ListBox>
                  </ComboBox.Popover>
                </ComboBox>

                <TextField
                  isRequired
                  minLength={8}
                  name="password"
                  type="password"
                  validate={(value) => {
                    if (value.length < 8) {
                      return "Password must be at least 8 characters";
                    }
                    if (!/[A-Z]/.test(value)) {
                      return "Password must contain at least one uppercase letter";
                    }
                    if (!/[0-9]/.test(value)) {
                      return "Password must contain at least one number";
                    }
                    return null;
                  }}
                >
                  <Label>Password</Label>
                  <Input placeholder="Enter your password" />
                  <Description>
                    Must be at least 8 characters with 1 uppercase and 1 number
                  </Description>
                  <FieldError />
                </TextField>
                <div className="flex gap-1">
                  <p>Already have an account ?</p>
                  <Link href="/signin" className="text-blue-400 font-semibold">
                    Sing In
                  </Link>
                </div>
              </FieldGroup>
              <Fieldset.Actions>
                <div className="flex gap-2 w-full">
                  <Button
                    type="submit"
                    color="success"
                    className="w-full bg-blue-700 hover:bg-blue-800"
                  >
                    Sign Up
                  </Button>
                  <Button
                    type="reset"
                    variant="secondary"
                    className="w-full text-black dark:text-white"
                  >
                    Reset
                  </Button>
                </div>
              </Fieldset.Actions>
            </Fieldset>
          </Form>
        </div>

        <div className="flex items-center my-4 mx-auto max-w-md">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="px-4 text-sm text-gray-500">OR</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        <div className="mx-auto text-center max-w-lg">
          <Button variant="tertiary" className="w-full" size="lg">
            Continue with Google <FaGoogle />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
