SRC_DIR   := cppFiles
BUILD_DIR := build
SRCS      := server.cpp greeter.cpp register.cpp login.cpp changeUserPass.cpp deleteUser.cpp dbLogin.cpp createProject.cpp deleteProject.cpp openProject.cpp saveProject.cpp changeProject.cpp getSongName.cpp encrypt.cpp googleAuth.cpp
OBJS      := $(addprefix $(BUILD_DIR)/, $(SRCS:.cpp=.o))
DEPS      := $(OBJS:.o=.d)
TARGET    := compiled
PORT      := 18080
URL       := http://localhost:$(PORT)/

UNAME := $(shell uname -s)

ifeq ($(UNAME),Darwin)
    OPEN     := open
    CXXFLAGS := -std=c++20 -I$(SRC_DIR) -DASIO_NO_DEPRECATED=0 -I/opt/homebrew/include
    LDFLAGS  := -L/opt/homebrew/lib -L/opt/homebrew/opt/libpq/lib
else
    OPEN     := explorer.exe
    CXXFLAGS := -std=c++17 -I$(SRC_DIR)
    LDFLAGS  :=
endif

CXXFLAGS += -Wall -Wextra -MMD -MP
LDLIBS   := -lpqxx -lpq -lpthread -lcurl

# Link step: .o files -> executable
$(TARGET): $(OBJS)
	$(CXX) $(OBJS) $(LDFLAGS) $(LDLIBS) -o $@

# Compile step: one .cpp -> one .o
$(BUILD_DIR)/%.o: $(SRC_DIR)/%.cpp
	@mkdir -p $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -c $< -o $@

clean:
	rm -rf $(BUILD_DIR) $(TARGET)

test: 
	make
	./$(TARGET)

run: $(TARGET)
	./$(TARGET)
	@echo "Opening $(OPEN) $(URL)"
	@(sleep 1 && $(OPEN) $(URL)) &

.PHONY: clean run

-include $(DEPS)