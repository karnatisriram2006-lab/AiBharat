'use client';

import { useState } from 'react';
import type { QuizQuestion } from '@/ai/flows/generate-quiz-question';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle } from 'lucide-react';

interface QuizDisplayProps {
    topicTitle: string;
    quizData: QuizQuestion;
    onSubmit: (selectedIndex: number) => void;
    isSubmitting: boolean;
}

export function QuizDisplay({ topicTitle, quizData, onSubmit, isSubmitting }: QuizDisplayProps) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const handleSelect = (index: number) => {
        if (submitted) return;
        setSelectedIndex(index);
    }
    
    const handleSubmit = () => {
        if (selectedIndex === null) return;
        setSubmitted(true);
        // Add a short delay to show feedback before transitioning
        setTimeout(() => {
            onSubmit(selectedIndex);
        }, 1500);
    }

    const getOptionClass = (index: number) => {
        if (!submitted) {
            return selectedIndex === index ? 'ring-2 ring-primary' : '';
        }
        if (index === quizData.correctIndex) {
            return 'bg-primary/20 ring-2 ring-primary';
        }
        if (index === selectedIndex && index !== quizData.correctIndex) {
            return 'bg-secondary/20 ring-2 ring-secondary';
        }
        return 'opacity-50';
    }
    
    const getIcon = (index: number) => {
        if (!submitted) return null;
        if (index === quizData.correctIndex) {
            return <CheckCircle className="h-5 w-5 text-primary" />;
        }
        if (index === selectedIndex) {
            return <XCircle className="h-5 w-5 text-secondary" />;
        }
        return null;
    }

    return (
        <Card className="w-full max-w-3xl">
            <CardHeader>
                <CardDescription className="text-primary">{topicTitle}</CardDescription>
                <CardTitle className="font-headline text-2xl !mt-2">{quizData.question}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {quizData.options.map((option, index) => (
                        <button
                            key={index}
                            disabled={submitted}
                            onClick={() => handleSelect(index)}
                            className={cn(
                                "p-4 rounded-lg text-left transition-all duration-300",
                                "border border-glass-border bg-surface hover:bg-white/10",
                                getOptionClass(index)
                            )}
                        >
                           <div className="flex items-center justify-between">
                                <span className="text-foreground/90">{option}</span>
                                {getIcon(index)}
                           </div>
                        </button>
                    ))}
                </div>
                {submitted && (
                     <div className="mt-6 rounded-lg border border-glass-border p-4 bg-white/5 animate-fade-in-up">
                        <p className="font-semibold text-foreground/90">Explanation</p>
                        <p className="text-muted-foreground">{quizData.explanation}</p>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex justify-end">
                {selectedIndex !== null && !submitted && (
                    <Button onClick={handleSubmit} disabled={isSubmitting} className="animate-fade-in-up">
                         {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Submit
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
