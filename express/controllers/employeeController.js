const Employee = require('../Schema/employee');

const createEmployee = async (req, res) => {
    try {
        const employee = await Employee.create(req.body);

        res.status(201).json({
            message: "Employee added successfully",
            data: employee
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find();

        res.status(200).json({
            message: "Employees fetched successfully",
            data: employees
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// UPDATE
const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee updated successfully",
            data: employee
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee deleted successfully",
            data: employee
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createEmployee,
    getEmployees,
    updateEmployee,
    deleteEmployee
};